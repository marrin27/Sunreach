import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import HomePage from "../interfaces/Home";
import LoginPage from "../interfaces/Login";
import { PostInteractionProvider } from "../shared/contexts/PostInteractionContext";
import { AppShellProvider } from "../shared/contexts/AppShellContext";
import { ViewStateScopeProvider } from "../shared/contexts/ViewStateScopeContext";
import { useViewStateRegistry } from "../shared/contexts/ViewStateContext";
import {
  ProfileNavigationProvider,
  useProfileNavigationController,
} from "../shared/contexts/ProfileNavigationContext";
import {
  CURRENT_PROFILE_HANDLE,
  getProfileByHandle,
  normalizeProfileHandle,
} from "../shared/data/profiles";
import { renderRouteView } from "./navigation/renderers";
import {
  getPathFromSection,
  resolveRouteFromPath,
  sectionFromRoute,
} from "./navigation/sectionRouteAdapter";
import {
  NAVIGATION_DESTINATIONS,
  resolveDestinationId,
  sectionFromDestination,
} from "./navigation/destinationAdapter";

// Estados iniciales con los que se recuperan las vistas cuando aún no tienen historial.

const SECTION_PATHS = {
  Inicio: "/home",
  Explorar: "/explorar",
  Foros: "/foros",
  Siguiendo: "/siguiendo",
  Historial: "/historial",
  Notificaciones: "/notificaciones",
  Listas: "/listas",
  Perfil: "/perfil",
};

const resolveSectionFromPath = (pathname = "/") => {
  if (pathname.startsWith("/explorar")) return "Explorar";
  if (pathname.startsWith("/foros")) return "Foros";
  if (pathname.startsWith("/siguiendo")) return "Siguiendo";
  if (pathname.startsWith("/historial")) return "Historial";
  if (pathname.startsWith("/notificaciones")) return "Notificaciones";
  if (pathname.startsWith("/listas")) return "Listas";
  if (pathname.startsWith("/perfil")) return "Perfil";
  return "Inicio";
};

const defaultHomeState = { scrollTop: 0, selectedPostId: null };
const defaultExploreState = { activeTab: "para-ti", scrollTop: 0 };
const defaultExploreSearchState = {
  activeTab: "top",
  scrollTop: 0,
  selectedPostId: null,
  searchQuery: "",
};
const defaultFollowingState = { scrollTop: 0 };
const defaultTrendState = { scrollTop: 0, selectedPostId: null };
const defaultHistoryState = {
  activeTab: "posts",
  scrollTop: 0,
  selectedPostId: null,
};
const defaultNotificationsState = { activeTab: "todos", scrollTop: 0 };
const defaultListsState = { scrollTop: 0, activeListId: null, selectedPostId: null };
const defaultForosState = {
  activeTab: "inicio",
  scrollTop: 0,
  activeForumId: null,
  selectedOpinionId: null,
  selectedNewsId: null,
  selectedPostId: null,
};
// La vista de perfil únicamente necesita recordar la posición del scroll
// central para restaurarla cuando se navega desde/hacia otras secciones.
const defaultProfileState = {
  scrollTop: 0,
  selectedPostId: null,
  selectedOpinionId: null,
  activeTab: "posts",
};


function resolveViewFallbackById(viewId) {
  if (!viewId) {
    return defaultHomeState;
  }

  if (viewId.startsWith("trend-")) {
    return defaultTrendState;
  }

  if (viewId === "explore") {
    return defaultExploreState;
  }

  if (viewId === "explore-search") {
    return defaultExploreSearchState;
  }

  if (viewId === "history") {
    return defaultHistoryState;
  }

  if (viewId === "notifications") {
    return defaultNotificationsState;
  }

  if (viewId === "following") {
    return defaultFollowingState;
  }

  if (viewId === "lists") {
    return defaultListsState;
  }

  if (viewId.startsWith("profile:")) {
    return defaultProfileState;
  }

  return defaultHomeState;
}

export default function App() {
  const navigate = useNavigate();
  const [currentPath, setCurrentPath] = useState(() =>
    typeof window !== "undefined" ? window.location.pathname : "/home"
  );
  const routeInfo = useMemo(() => resolveRouteFromPath(currentPath), [currentPath]);

  const [isAuthenticated, setIsAuthenticated] = useState(() =>
    Boolean(typeof window !== "undefined" && localStorage.getItem("token"))
  );

  const [activeSection, setActiveSection] = useState(() => resolveSectionFromPath(typeof window !== "undefined" ? window.location.pathname : "/home"));
  const [pendingComposer, setPendingComposer] = useState(false);
  const [composerPresetPost, setComposerPresetPost] = useState(null);
  // Identificador de la tendencia que se mostrará en la interfaz dedicada.
  const [activeTrendId, setActiveTrendId] = useState(null);
  // Consulta pendiente que debe abrir la interfaz de resultados al navegar a Explorar.
  const [pendingSearchQuery, setPendingSearchQuery] = useState(null);
  // Información necesaria para regresar a la vista de origen tras consultar
  // los resultados globales desde cualquier sidebar.
  const [searchReturnInfo, setSearchReturnInfo] = useState(null);
  const [pendingExploreSearchInput, setPendingExploreSearchInput] = useState(null);
  // Permite devolver a la persona usuaria a la vista desde la que abrió el
  // modal global del compositor una vez que lo cierra.
  const [composerReturnInfo, setComposerReturnInfo] = useState(null);
  const [composerForumContext, setComposerForumContext] = useState(null);
  const { rememberViewState, getViewState, resetViewStateRegistry } = useViewStateRegistry();
  const {
    activeProfileHandle,
    profileFallbackData,
    profileReturnInfo,
    openOwnProfile,
    openProfile,
    closeProfile,
    resetProfileNavigation,
    hydrateProfileRoute,
  } = useProfileNavigationController({
    activeSection,
    activeTrendId,
    setActiveSection,
    setActiveTrendId,
    setPendingSearchQuery,
    rememberViewState,
    getViewState,
    resolveViewFallback: resolveViewFallbackById,
  });

  const navigateToPath = useCallback((path, options) => {
    if (!path) {
      return;
    }

    navigate(path, options);
    setCurrentPath(path);
  }, [navigate]);

  useEffect(() => {
    function handleStorage() {
      setIsAuthenticated(Boolean(localStorage.getItem("token")));
    }

    window.addEventListener("storage", handleStorage);
    return () => window.removeEventListener("storage", handleStorage);
  }, []);

  useEffect(() => {
    const syncPathFromBrowser = () => {
      if (typeof window === "undefined") {
        return;
      }

      setCurrentPath(window.location.pathname);
    };

    window.addEventListener("popstate", syncPathFromBrowser);
    return () => window.removeEventListener("popstate", syncPathFromBrowser);
  }, []);

  useEffect(() => {
    if (!isAuthenticated) {
      setActiveSection("Inicio");
      setPendingComposer(false);
      setComposerPresetPost(null);
      setActiveTrendId(null);
      setPendingSearchQuery(null);
      setComposerReturnInfo(null);
      setComposerForumContext(null);
      resetProfileNavigation();
    }
  }, [isAuthenticated, resetProfileNavigation]);

  useEffect(() => {
    if (!isAuthenticated) {
      return;
    }

    const sectionFromUrl = sectionFromRoute(routeInfo);
    setActiveSection(sectionFromUrl);

    if (routeInfo.routeKey.startsWith("trend-")) {
      setActiveTrendId(routeInfo.params.id ?? null);
      return;
    }

    setActiveTrendId(null);

    if (routeInfo.routeKey.startsWith("profile:")) {
      hydrateProfileRoute(routeInfo.params.handle);
      return;
    }

    if (activeSection === "Perfil") {
      resetProfileNavigation();
    }
  }, [activeSection, hydrateProfileRoute, isAuthenticated, resetProfileNavigation, routeInfo]);

  // Si la persona usuaria abandona la sección de explorar limpiamos el detalle
  // para evitar que la vista específica permanezca fuera de contexto.
  useEffect(() => {
    if (activeSection !== "Explorar" && activeTrendId) {
      setActiveTrendId(null);
    }
  }, [activeSection, activeTrendId]);

  useEffect(() => {
    if (!isAuthenticated) {
      return;
    }

    const sectionFromPath = resolveSectionFromPath(currentPath);
    if (sectionFromPath !== activeSection) {
      if (sectionFromPath === "Perfil") {
        openOwnProfile();
      } else {
        setActiveSection(sectionFromPath);
      }
    }
  }, [activeSection, currentPath, isAuthenticated, openOwnProfile]);

  const handleLogout = () => {
    setIsAuthenticated(false);
    setActiveSection("Inicio");
    setPendingComposer(false);
    setComposerPresetPost(null);
    setActiveTrendId(null);
    setPendingSearchQuery(null);
    resetViewStateRegistry();
    setComposerReturnInfo(null);
    setComposerForumContext(null);
    resetProfileNavigation();
  };

  const handleComposerIntentHandled = useCallback(() => {
    setPendingComposer(false);
    setComposerPresetPost(null);
  }, []);

  const handleOpenOwnProfile = useCallback(() => {
    openOwnProfile();
    setComposerReturnInfo(null);
    setComposerForumContext(null);
    navigateToPath(getPathFromSection("Perfil", { profileHandle: CURRENT_PROFILE_HANDLE }));
  }, [navigateToPath, openOwnProfile]);

  const handleOpenProfile = useCallback(
    (profile, options = {}) => {
      if (!profile) {
        return;
      }

      openProfile(profile, options);
      const normalizedHandle = normalizeProfileHandle(
        profile.handle,
        profile.id ?? CURRENT_PROFILE_HANDLE
      );
      navigateToPath(getPathFromSection("Perfil", { profileHandle: normalizedHandle }));
    },
    [navigateToPath, openProfile]
  );

  const handleCloseProfile = useCallback(() => {
    const returnViewId = profileReturnInfo?.originViewId;
    const returnSection = profileReturnInfo?.originSection;
    const returnHandle = profileReturnInfo?.profileHandle;

    closeProfile();

    if (returnViewId?.startsWith("profile:")) {
      const profileHandle = returnHandle ?? returnViewId.replace("profile:", "");
      navigateToPath(getPathFromSection("Perfil", { profileHandle }));
      return;
    }

    if (returnViewId?.startsWith("trend-")) {
      navigateToPath(getPathFromSection("Explorar", { trendId: returnViewId.replace("trend-", "") }));
      return;
    }

    if (returnViewId === "explore" || returnViewId === "explore-search") {
      navigateToPath(getPathFromSection("Explorar"));
      return;
    }

    if (returnSection) {
      navigateToPath(getPathFromSection(returnSection));
      return;
    }

    navigateToPath(getPathFromSection("Inicio"));
  }, [closeProfile, navigateToPath, profileReturnInfo]);

  const handleNavigateSection = useCallback(
    (destinationInput, options = {}) => {
      const destinationId = resolveDestinationId(destinationInput);
      if (!destinationId || destinationId === NAVIGATION_DESTINATIONS.MAS) {
        return;
      }

      const section = sectionFromDestination(destinationId);
      if (!section) {
        return;
      }

      if (section === "Perfil") {
        handleOpenOwnProfile();
        return;
      }

      if (section === "Foros" && options?.initialActiveTab) {
        rememberViewState("foros", {
          ...defaultForosState,
          activeTab: options.initialActiveTab,
        });
      }

      navigateToPath(getPathFromSection(section));
      setActiveSection(section);
      setActiveTrendId(null);
      setComposerReturnInfo(null);
      setComposerForumContext(null);
      resetProfileNavigation();
    },
    [handleOpenOwnProfile, navigateToPath, rememberViewState, resetProfileNavigation]
  );

  const handleRequestAddNews = useCallback(
    (options = {}) => {
      const {
        originView,
        originSection,
        stateSnapshot,
        originProfileHandle,
        originProfileFallback,
        originTrendId,
        searchQuery,
        presetPost,
        forumId,
        composerMode,
        lockComposerMode,
        lockForumAudience,
      } = options ?? {};

      if (originView && stateSnapshot) {
        rememberViewState(originView, stateSnapshot);
      }

      const resolvedSection =
        typeof originSection === "string" && originSection.trim()
          ? originSection
          : activeSection;

      if (resolvedSection && resolvedSection !== "Inicio") {
        const resolvedProfileHandle =
          resolvedSection === "Perfil"
            ? normalizeProfileHandle(
                originProfileHandle ??
                  activeProfileHandle ??
                  CURRENT_PROFILE_HANDLE,
                CURRENT_PROFILE_HANDLE
              )
            : null;

        const resolvedProfileFallback =
          resolvedSection === "Perfil"
            ? originProfileFallback ??
              (resolvedProfileHandle
                ? getProfileByHandle(resolvedProfileHandle)
                : null)
            : null;

        const resolvedTrendId =
          resolvedSection === "Explorar"
            ? originTrendId ?? (originView?.startsWith("trend-")
                ? originTrendId ?? activeTrendId
                : null)
            : null;

        const resolvedSearchQuery =
          resolvedSection === "Explorar" ? searchQuery ?? null : null;

        setComposerReturnInfo({
          section: resolvedSection,
          profileHandle: resolvedProfileHandle,
          profileFallback: resolvedProfileFallback,
          trendId: resolvedTrendId,
          searchQuery: resolvedSearchQuery,
        });
      } else {
        setComposerReturnInfo(null);
        setComposerForumContext(null);
      }

      setComposerPresetPost(presetPost ?? null);
      setComposerForumContext(
        forumId
          ? {
              forumId,
              composerMode: composerMode ?? null,
              lockComposerMode: Boolean(lockComposerMode),
              lockForumAudience: Boolean(lockForumAudience),
            }
          : null
      );
      setPendingComposer(true);
    },
    [activeSection, activeProfileHandle, activeTrendId, rememberViewState]
  );

  const handleComposerClosed = useCallback(
    (options = {}) => {
      if (!composerReturnInfo) {
        setComposerForumContext(null);
        setComposerPresetPost(null);
        return;
      }

      const { section, profileHandle, profileFallback, trendId, searchQuery } =
        composerReturnInfo;

      setComposerReturnInfo(null);
      setComposerForumContext(null);
      resetProfileNavigation();
      setComposerPresetPost(null);

      if (section === "Perfil" && profileHandle) {
        setActiveTrendId(null);
        handleOpenProfile(
          profileFallback ?? getProfileByHandle(profileHandle),
          { originSection: "Perfil", originProfileHandle: profileHandle }
        );
        setActiveSection("Perfil");
        return;
      }


      if (section === "Explorar") {
        setActiveTrendId(trendId ?? null);
        navigateToPath(getPathFromSection("Explorar", { trendId }));
        setActiveSection("Explorar");
        if (searchQuery != null) {
          setPendingSearchQuery(searchQuery);
        }
        return;
      }

      if (section) {
        navigateToPath(getPathFromSection(section));
        setActiveSection(section);
      } else {
        navigateToPath(getPathFromSection("Inicio"));
        setActiveSection("Inicio");
      }
    },
    [composerReturnInfo, handleOpenProfile, navigateToPath, resetProfileNavigation, setActiveSection, setActiveTrendId, setPendingSearchQuery]
  );

  const handleOpenTrend = useCallback(
    (trendId, stateSnapshot) => {
      if (stateSnapshot) {
        rememberViewState("explore", stateSnapshot);
      }
      navigateToPath(getPathFromSection("Explorar", { trendId }));
      setActiveSection("Explorar");
      setActiveTrendId(trendId);
    },
    [navigateToPath, rememberViewState]
  );

  const handleCloseTrend = () => {
    navigateToPath(getPathFromSection("Explorar"));
    setActiveTrendId(null);
  };

  const handleRememberExploreState = useCallback(
    (stateSnapshot) => {
      rememberViewState("explore", stateSnapshot);
    },
    [rememberViewState]
  );

  const handleRememberExploreSearchState = useCallback(
    (stateSnapshot) => {
      rememberViewState("explore-search", stateSnapshot);
    },
    [rememberViewState]
  );

  // Permite que cualquier buscador lateral abra directamente la vista de resultados.
  const handleSubmitGlobalSearch = useCallback(
    (query, options = {}) => {
      const rawQuery = typeof query === "string" ? query : "";
      const normalizedQuery = rawQuery.trim();

      const {
        originView,
        originSection,
        stateSnapshot,
        originProfileHandle,
        originProfileFallback,
      } = options;

      if (originView && stateSnapshot) {
        rememberViewState(originView, stateSnapshot);
      }

      const resolvedSection =
        typeof originSection === "string" && originSection.trim()
          ? originSection
          : activeSection;

      if (originView) {
        const normalizedOriginProfile =
          resolvedSection === "Perfil"
            ? normalizeProfileHandle(
                originProfileHandle ?? activeProfileHandle ?? CURRENT_PROFILE_HANDLE,
                CURRENT_PROFILE_HANDLE
              )
            : null;

        setSearchReturnInfo({
          section: resolvedSection,
          viewId: originView,
          profileHandle: normalizedOriginProfile,
          profileFallback:
            resolvedSection === "Perfil"
              ? originProfileFallback ?? null
              : null,
        });
      } else {
        setSearchReturnInfo(null);
      }

      setPendingSearchQuery(normalizedQuery);
      navigateToPath(getPathFromSection("Explorar"));
      setActiveSection("Explorar");
      setPendingComposer(false);
      setActiveTrendId(null);
      resetProfileNavigation();
    },
    [navigateToPath, rememberViewState, activeSection, activeProfileHandle, resetProfileNavigation]
  );

  const handlePrefillExploreSearch = useCallback(
    (query, options = {}) => {
      const rawQuery = typeof query === "string" ? query : "";
      const normalizedQuery = rawQuery.trim();

      const {
        originView,
        originSection,
        stateSnapshot,
        originProfileHandle,
        originProfileFallback,
      } = options;

      if (originView && stateSnapshot) {
        rememberViewState(originView, stateSnapshot);
      }

      const resolvedSection =
        typeof originSection === "string" && originSection.trim()
          ? originSection
          : activeSection;

      if (originView) {
        const normalizedOriginProfile =
          resolvedSection === "Perfil"
            ? normalizeProfileHandle(
                originProfileHandle ?? activeProfileHandle ?? CURRENT_PROFILE_HANDLE,
                CURRENT_PROFILE_HANDLE
              )
            : null;

        setSearchReturnInfo({
          section: resolvedSection,
          viewId: originView,
          profileHandle: normalizedOriginProfile,
          profileFallback:
            resolvedSection === "Perfil"
              ? originProfileFallback ?? null
              : null,
        });
      } else {
        setSearchReturnInfo(null);
      }

      setPendingExploreSearchInput(normalizedQuery);
      setPendingSearchQuery(null);
      navigateToPath(getPathFromSection("Explorar"));
      setActiveSection("Explorar");
      setPendingComposer(false);
      setActiveTrendId(null);
      resetProfileNavigation();
    },
    [navigateToPath, rememberViewState, activeSection, activeProfileHandle, resetProfileNavigation]
  );

  // Handler estable que marca como atendida la consulta reenviada desde otros
  // paneles de búsqueda sin provocar reejecuciones del efecto en Explorar.
  const handlePendingSearchHandled = useCallback(() => {
    setPendingSearchQuery(null);
  }, []);

  const handlePendingExploreSearchInputHandled = useCallback(() => {
    setPendingExploreSearchInput(null);
  }, []);

  const handleExploreSearchExit = useCallback(() => {
    if (!searchReturnInfo) {
      return;
    }

    const { section, profileHandle, profileFallback } = searchReturnInfo;
    setSearchReturnInfo(null);

    if (section === "Perfil" && profileHandle) {
      handleOpenProfile(profileFallback ?? getProfileByHandle(profileHandle), {
        originSection: "Perfil",
        originProfileHandle: profileHandle,
      });
      return;
    }

    if (section) {
      navigateToPath(getPathFromSection(section));
      setActiveSection(section);
    } else {
      navigateToPath(getPathFromSection("Inicio"));
      setActiveSection("Inicio");
    }
  }, [handleOpenProfile, navigateToPath, searchReturnInfo]);

  useEffect(() => {
    if (activeSection !== "Explorar" && searchReturnInfo) {
      setSearchReturnInfo(null);
    }
  }, [activeSection, searchReturnInfo]);

  const resolvedActiveSection = sectionFromRoute(routeInfo);

  const isViewingCurrentProfile =
    resolvedActiveSection === "Perfil" &&
    normalizeProfileHandle(activeProfileHandle, CURRENT_PROFILE_HANDLE) ===
      normalizeProfileHandle(CURRENT_PROFILE_HANDLE);

  const appShellValue = {
    activeSection: resolvedActiveSection,
    onNavigateSection: handleNavigateSection,
    onLogout: handleLogout,
    onOpenProfile: handleOpenProfile,
    onCloseProfile: handleCloseProfile,
    isProfileNavActive: isViewingCurrentProfile,
    // Permite que el botón "Añadir noticia" del sidebar siga disponible en todas
    // las vistas reutilizando el mismo manejador.
    onRequestAddNews: handleRequestAddNews,
    onSubmitGlobalSearch: handleSubmitGlobalSearch,
    onPrefillExploreSearch: handlePrefillExploreSearch,
    pendingSearchQuery,
    pendingSearchInput: pendingExploreSearchInput,
    onPendingSearchHandled: handlePendingSearchHandled,
    onPendingSearchInputHandled: handlePendingExploreSearchInputHandled,
    onExitExploreSearch: handleExploreSearchExit,
  };

  const handleInteractionOpenPostDetail = useCallback(
    (post) => {
      const postId = post?.id ?? null;
      if (!postId) {
        return;
      }

      if (activeSection === "Explorar" && activeTrendId) {
        rememberViewState(`trend-${activeTrendId}`, { selectedPostId: postId });
        return;
      }

      if (activeSection === "Explorar") {
        rememberViewState("explore-search", { selectedPostId: postId });
        return;
      }

      if (activeSection === "Historial") {
        rememberViewState("history", { selectedPostId: postId });
        return;
      }

      if (activeSection === "Listas") {
        rememberViewState("lists", { selectedPostId: postId });
        return;
      }

      if (activeSection === "Perfil" && activeProfileHandle) {
        rememberViewState(`profile:${activeProfileHandle}`, { selectedPostId: postId });
        return;
      }

      if (activeSection === "Foros") {
        rememberViewState("foros", { selectedPostId: postId, selectedOpinionId: null, selectedNewsId: null });
        return;
      }

      rememberViewState("home", { selectedPostId: postId });
    },
    [activeProfileHandle, activeSection, activeTrendId, rememberViewState]
  );

  const handleInteractionOpenOpinionDetail = useCallback(
    (opinion) => {
      const opinionId = opinion?.id ?? null;
      if (!opinionId) {
        return;
      }

      if (activeSection === "Foros") {
        rememberViewState("foros", { selectedOpinionId: opinionId, selectedNewsId: null });
        return;
      }

      if (activeSection === "Perfil" && activeProfileHandle) {
        rememberViewState(`profile:${activeProfileHandle}`, { selectedOpinionId: opinionId });
      }
    },
    [activeProfileHandle, activeSection, rememberViewState]
  );

  const rememberHomeStateHandler = useCallback(
    (snapshot) => rememberViewState("home", snapshot),
    [rememberViewState]
  );
  const rememberFollowingStateHandler = useCallback(
    (snapshot) => rememberViewState("following", snapshot),
    [rememberViewState]
  );
  const rememberHistoryStateHandler = useCallback(
    (snapshot) => rememberViewState("history", snapshot),
    [rememberViewState]
  );
  const rememberNotificationsStateHandler = useCallback(
    (snapshot) => rememberViewState("notifications", snapshot),
    [rememberViewState]
  );
  const rememberListsStateHandler = useCallback(
    (snapshot) => rememberViewState("lists", snapshot),
    [rememberViewState]
  );
  const rememberForosStateHandler = useCallback(
    (snapshot) => rememberViewState("foros", snapshot),
    [rememberViewState]
  );
  const rememberProfileStateHandler = useCallback(
    (profileHandle, snapshot) => {
      if (!profileHandle) {
        return;
      }
      rememberViewState(`profile:${profileHandle}`, snapshot);
    },
    [rememberViewState]
  );
  const trendStateId = activeTrendId ? `trend-${activeTrendId}` : null;
  const rememberTrendStateHandler = useMemo(() => {
    if (!trendStateId) {
      return null;
    }
    return (snapshot) => rememberViewState(trendStateId, snapshot);
  }, [rememberViewState, trendStateId]);
  const rememberProfileState = useMemo(() => {
    if (!activeProfileHandle) {
      return null;
    }
    return (snapshot) => rememberProfileStateHandler(activeProfileHandle, snapshot);
  }, [activeProfileHandle, rememberProfileStateHandler]);

  if (!isAuthenticated) {
    return (
      <LoginPage
        onLogin={() => {
          setIsAuthenticated(true);
          const restoredPath = resolveRouteFromPath(currentPath).path;
          navigateToPath(restoredPath ?? SECTION_PATHS.Inicio);
        }}
      />
    );
  }

  const { mainView, homeScopeValue } = renderRouteView({
    routeInfo,
    getViewState,
    defaults: {
      home: defaultHomeState,
      explore: defaultExploreState,
      exploreSearch: defaultExploreSearchState,
      following: defaultFollowingState,
      trend: defaultTrendState,
      history: defaultHistoryState,
      notifications: defaultNotificationsState,
      lists: defaultListsState,
      foros: defaultForosState,
      profile: defaultProfileState,
    },
    handlers: {
      onComposerIntentHandled: handleComposerIntentHandled,
      onComposerClosed: handleComposerClosed,
      onOpenTrend: handleOpenTrend,
      onCloseTrend: handleCloseTrend,
      rememberHomeState: rememberHomeStateHandler,
      rememberExploreState: handleRememberExploreState,
      rememberExploreSearchState: handleRememberExploreSearchState,
      rememberFollowingState: rememberFollowingStateHandler,
      rememberHistoryState: rememberHistoryStateHandler,
      rememberNotificationsState: rememberNotificationsStateHandler,
      rememberListsState: rememberListsStateHandler,
      rememberForosState: rememberForosStateHandler,
      rememberProfileState: rememberProfileState ?? undefined,
      rememberTrendState: rememberTrendStateHandler ?? undefined,
    },
    state: {
      pendingComposer,
      composerPresetPost,
      composerForumContext,
      activeProfileHandle,
      profileFallbackData,
      profileReturnInfo,
    },
  });

  const shouldRenderComposerHost = pendingComposer || Boolean(composerReturnInfo);

  return (
    <ProfileNavigationProvider value={{
      activeProfileHandle,
      profileFallbackData,
      profileReturnInfo,
      openOwnProfile: handleOpenOwnProfile,
      openProfile: handleOpenProfile,
      closeProfile: handleCloseProfile,
      resetProfileNavigation,
    }}>
      <AppShellProvider value={appShellValue}>
      <PostInteractionProvider
        openPostDetail={handleInteractionOpenPostDetail}
        openOpinionDetail={handleInteractionOpenOpinionDetail}
      >
        <>
          {mainView}
          {shouldRenderComposerHost && resolvedActiveSection !== "Inicio" ? (
            <ViewStateScopeProvider value={homeScopeValue}>
              <HomePage
                shouldOpenComposer={pendingComposer}
                composerPresetPost={composerPresetPost}
                onComposerIntentHandled={handleComposerIntentHandled}
                onComposerClosed={handleComposerClosed}
                composerForumContext={composerForumContext}
                renderOnlyComposer
              />
            </ViewStateScopeProvider>
          ) : null}
        </>
      </PostInteractionProvider>
      </AppShellProvider>
    </ProfileNavigationProvider>
  );
}
