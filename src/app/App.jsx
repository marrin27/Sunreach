import { useCallback, useEffect, useMemo, useState } from "react";
import HomePage from "../interfaces/Home";
import ExplorePage from "../interfaces/Explore";
import SiguiendoPage from "../interfaces/Siguiendo";
import ProfilePage from "../interfaces/Profile";
import HistorialPage from "../interfaces/Historial";
import NotificacionesPage from "../interfaces/Notificaciones";
import ListasPage from "../interfaces/Listas";
import ForosPage from "../interfaces/Foros";
// Importamos la vista de detalle perteneciente a Explorar para mantener la
// navegación encapsulada dentro de la misma interfaz.
import TrendDetailPage from "../interfaces/Explore/TrendDetail";
import LoginPage from "../interfaces/Login";
import { PostInteractionProvider } from "../shared/contexts/PostInteractionContext";
import {
  CURRENT_PROFILE_HANDLE,
  getProfileByHandle,
  normalizeProfileHandle,
} from "../shared/data/profiles";

// Estados iniciales con los que se recuperan las vistas cuando aún no tienen historial.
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

export default function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(() =>
    Boolean(typeof window !== "undefined" && localStorage.getItem("token"))
  );
  const [activeSection, setActiveSection] = useState("Inicio");
  const [pendingComposer, setPendingComposer] = useState(false);
  const [composerPresetPost, setComposerPresetPost] = useState(null);
  // Identificador de la tendencia que se mostrará en la interfaz dedicada.
  const [activeTrendId, setActiveTrendId] = useState(null);
  // Manejador del perfil actualmente abierto en la vista dedicada.
  const [activeProfileHandle, setActiveProfileHandle] = useState(null);
  // Información mínima que llega desde la vista origen para reconstruir el perfil.
  const [profileFallbackData, setProfileFallbackData] = useState(null);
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
  // Mantiene el destino al que debe regresar la navegación cuando la persona
  // usuaria cierra un perfil. Se almacena la sección de procedencia para
  // restaurar correctamente el estado recordado.
  const [profileReturnInfo, setProfileReturnInfo] = useState(null);
  // Registro general de estados recordados por vista (scroll, pestañas, filtros…).
  const [viewStateRegistry, setViewStateRegistry] = useState({});

  // Permite que cualquier interfaz almacene su posición de scroll, pestañas u
  // otros filtros antes de navegar a otra vista para que se restauren al volver.
  const rememberViewState = useCallback((viewId, snapshot) => {
    if (!viewId || !snapshot) {
      return;
    }

    setViewStateRegistry((previous) => {
      const previousState = previous[viewId] ?? {};
      const nextState = { ...previousState, ...snapshot };
      const hasChanged =
        Object.keys(nextState).length !== Object.keys(previousState).length ||
        Object.entries(nextState).some(([key, value]) => previousState[key] !== value);

      if (!hasChanged) {
        return previous;
      }

      return {
        ...previous,
        [viewId]: nextState,
      };
    });
  }, []);

  // Recupera el estado guardado de la vista indicada o devuelve el valor por
  // defecto cuando todavía no existe ningún registro.
  const getViewState = useCallback(
    (viewId, fallback = {}) => {
      return viewStateRegistry[viewId] ?? fallback;
    },
    [viewStateRegistry]
  );

  useEffect(() => {
    function handleStorage() {
      setIsAuthenticated(Boolean(localStorage.getItem("token")));
    }

    window.addEventListener("storage", handleStorage);
    return () => window.removeEventListener("storage", handleStorage);
  }, []);

  useEffect(() => {
    if (!isAuthenticated) {
      setActiveSection("Inicio");
      setPendingComposer(false);
      setComposerPresetPost(null);
      setActiveTrendId(null);
      setActiveProfileHandle(null);
      setProfileFallbackData(null);
      setPendingSearchQuery(null);
      setComposerReturnInfo(null);
      setComposerForumContext(null);
    }
  }, [isAuthenticated]);

  // Si la persona usuaria abandona la sección de explorar limpiamos el detalle
  // para evitar que la vista específica permanezca fuera de contexto.
  useEffect(() => {
    if (activeSection !== "Explorar" && activeTrendId) {
      setActiveTrendId(null);
    }
  }, [activeSection, activeTrendId]);

  const handleLogout = () => {
    setIsAuthenticated(false);
    setActiveSection("Inicio");
    setPendingComposer(false);
    setComposerPresetPost(null);
    setActiveTrendId(null);
    setPendingSearchQuery(null);
    setViewStateRegistry({});
    setComposerReturnInfo(null);
    setComposerForumContext(null);
  };

  const handleComposerIntentHandled = useCallback(() => {
    setPendingComposer(false);
    setComposerPresetPost(null);
  }, []);

  const handleNavigateSection = (section, options = {}) => {
    if (section === "Perfil") {
      // Al acceder desde la barra lateral recuperamos siempre el perfil propio
      // para impedir que se conserve otra cuenta abierta de visitas previas.
      const normalizedCurrent = normalizeProfileHandle(CURRENT_PROFILE_HANDLE);
      setActiveSection("Perfil");
      setActiveTrendId(null);
      setActiveProfileHandle(normalizedCurrent);
      setProfileFallbackData(getProfileByHandle(normalizedCurrent));
      setProfileReturnInfo(null);
      setComposerReturnInfo(null);
      setComposerForumContext(null);
      return;
    }


    if (section === "Foros" && options?.initialActiveTab) {
      rememberViewState("foros", {
        ...defaultForosState,
        activeTab: options.initialActiveTab,
      });
    }

    setActiveSection(section);
    setActiveTrendId(null);
    setActiveProfileHandle(null);
    setProfileFallbackData(null);
    setProfileReturnInfo(null);
    setComposerReturnInfo(null);
    setComposerForumContext(null);
  };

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
      setComposerPresetPost(null);

      if (section === "Perfil" && profileHandle) {
        setActiveTrendId(null);
        setActiveProfileHandle(profileHandle);
        setProfileFallbackData(
          profileFallback ?? getProfileByHandle(profileHandle)
        );
        setActiveSection("Perfil");
        return;
      }

      setActiveProfileHandle(null);
      setProfileFallbackData(null);

      if (section === "Explorar") {
        setActiveTrendId(trendId ?? null);
        setActiveSection("Explorar");
        if (searchQuery != null) {
          setPendingSearchQuery(searchQuery);
        }
        return;
      }

      if (section) {
        setActiveSection(section);
      } else {
        setActiveSection("Inicio");
      }
    },
    [
      composerReturnInfo,
      setActiveProfileHandle,
      setActiveSection,
      setActiveTrendId,
      setPendingSearchQuery,
      setProfileFallbackData,
    ]
  );

  const handleOpenTrend = useCallback(
    (trendId, stateSnapshot) => {
      if (stateSnapshot) {
        rememberViewState("explore", stateSnapshot);
      }
      setActiveSection("Explorar");
      setActiveTrendId(trendId);
      setActiveProfileHandle(null);
      setProfileFallbackData(null);
    },
    [rememberViewState]
  );

  const handleCloseTrend = () => {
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

  const handleOpenProfile = useCallback(
    (profileInput, options = {}) => {
      if (!profileInput) {
        return;
      }

      const normalized = normalizeProfileHandle(
        profileInput.handle,
        profileInput.id ?? CURRENT_PROFILE_HANDLE
      );
      if (!normalized) {
        return;
      }

      const {
        originView,
        originSection,
        stateSnapshot,
        originProfileHandle,
        searchQuery,
      } = options;

      const resolvedOriginSection =
        typeof originSection === "string" && originSection.trim()
          ? originSection
          : activeSection;

      const fallbackOriginViewId = (() => {
        if (resolvedOriginSection === "Explorar") {
          return activeTrendId ? `trend-${activeTrendId}` : "explore";
        }

        if (resolvedOriginSection === "Historial") {
          return "history";
        }

        if (resolvedOriginSection === "Notificaciones") {
          return "notifications";
        }

        if (resolvedOriginSection === "Siguiendo") {
          return "following";
        }

        if (resolvedOriginSection === "Listas") {
          return "lists";
        }

        if (resolvedOriginSection === "Perfil") {
          const profileHandle = normalizeProfileHandle(
            activeProfileHandle ?? CURRENT_PROFILE_HANDLE,
            CURRENT_PROFILE_HANDLE
          );
          return profileHandle ? `profile:${profileHandle}` : "profile";
        }

        return "home";
      })();

      const resolvedOriginViewId =
        originView ?? fallbackOriginViewId;

      if (resolvedOriginViewId && stateSnapshot) {
        rememberViewState(resolvedOriginViewId, stateSnapshot);
      }
      // Cuando un perfil abre a otro perfil relacionado guardamos el identificador
      // original para poder volver exactamente al mismo usuario y restaurar su
      // desplazamiento anterior en lugar de regresar a la vista de inicio.
      const resolvedOriginProfileHandle =
        resolvedOriginSection === "Perfil"
          ? normalizeProfileHandle(
              originProfileHandle ??
                activeProfileHandle ??
                resolvedOriginViewId?.replace("profile:", "") ??
                CURRENT_PROFILE_HANDLE
            )
          : null;
      setProfileReturnInfo({
        originSection: resolvedOriginSection,
        originViewId: resolvedOriginViewId,
        profileHandle: resolvedOriginProfileHandle,
        searchQuery: searchQuery ?? stateSnapshot?.searchQuery ?? null,
        stateSnapshot: stateSnapshot ?? null,
      });

      setActiveSection("Perfil");
      setActiveTrendId(null);
      setActiveProfileHandle(normalized);
      setProfileFallbackData(profileInput);
    },
    [rememberViewState, activeSection, activeProfileHandle, activeTrendId]
  );

  const handleCloseProfile = useCallback(() => {
    const returnViewId = profileReturnInfo?.originViewId;
    const returnSection = profileReturnInfo?.originSection;
    const returnHandle = profileReturnInfo?.profileHandle;

    const resolvedViewState =
      profileReturnInfo?.stateSnapshot ??
      (returnViewId
        ? getViewState(
            returnViewId,
            returnViewId.startsWith("trend-")
              ? defaultTrendState
              : returnViewId === "explore"
                ? defaultExploreState
                : returnViewId === "explore-search"
                  ? defaultExploreSearchState
                  : returnViewId === "history"
                    ? defaultHistoryState
                    : returnViewId === "notifications"
                      ? defaultNotificationsState
                    : returnViewId === "following"
                      ? defaultFollowingState
                      : returnViewId === "lists"
                        ? defaultListsState
                        : returnViewId?.startsWith("profile:")
                          ? defaultProfileState
                          : defaultHomeState
          )
        : null);

    if (returnViewId?.startsWith("profile:") || (returnSection === "Perfil" && returnHandle)) {
      const resolvedHandle =
        returnHandle ?? returnViewId?.replace("profile:", "") ?? null;
      if (resolvedHandle) {
        setActiveTrendId(null);
        setActiveSection("Perfil");
        setActiveProfileHandle(resolvedHandle);
        setProfileFallbackData(getProfileByHandle(resolvedHandle));
        setProfileReturnInfo(null);
        return;
      }
    }

    setActiveProfileHandle(null);
    setProfileFallbackData(null);

    if (returnViewId?.startsWith("trend-")) {
      setActiveSection("Explorar");
      setActiveTrendId(returnViewId.replace("trend-", ""));
      setPendingSearchQuery(null);
      setProfileReturnInfo(null);
      return;
    }

    if (returnViewId === "explore-search") {
      setActiveSection("Explorar");
      setActiveTrendId(null);
      setPendingSearchQuery(
        profileReturnInfo?.searchQuery ??
          resolvedViewState?.searchQuery ??
          null
      );
      setProfileReturnInfo(null);
      return;
    }

    if (returnViewId === "explore") {
      setActiveSection("Explorar");
      setActiveTrendId(null);
      setPendingSearchQuery(null);
      setProfileReturnInfo(null);
      return;
    }

    if (returnViewId === "history") {
      setActiveSection("Historial");
      setActiveTrendId(null);
      setProfileReturnInfo(null);
      return;
    }

    if (returnViewId === "notifications") {
      setActiveSection("Notificaciones");
      setActiveTrendId(null);
      setProfileReturnInfo(null);
      return;
    }

    if (returnViewId === "following") {
      setActiveSection("Siguiendo");
      setActiveTrendId(null);
      setProfileReturnInfo(null);
      return;
    }

    if (returnViewId === "lists") {
      setActiveSection("Listas");
      setActiveTrendId(null);
      setProfileReturnInfo(null);
      return;
    }

    if (returnSection) {
      setActiveSection(returnSection);
    } else {
      setActiveSection("Inicio");
    }

    setActiveTrendId(null);
    setProfileReturnInfo(null);
  }, [
    getViewState,
    profileReturnInfo,
  ]);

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
      setActiveSection("Explorar");
      setPendingComposer(false);
      setActiveTrendId(null);
      setActiveProfileHandle(null);
      setProfileFallbackData(null);
      setProfileReturnInfo(null);
    },
    [
      rememberViewState,
      activeSection,
      activeProfileHandle,
    ]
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
      setActiveSection("Explorar");
      setPendingComposer(false);
      setActiveTrendId(null);
      setActiveProfileHandle(null);
      setProfileFallbackData(null);
      setProfileReturnInfo(null);
    },
    [
      rememberViewState,
      activeSection,
      activeProfileHandle,
    ]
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
      setActiveProfileHandle(profileHandle);
      setProfileFallbackData(
        profileFallback ?? getProfileByHandle(profileHandle)
      );
      setActiveSection("Perfil");
      return;
    }

    if (section) {
      setActiveSection(section);
    } else {
      setActiveSection("Inicio");
    }
  }, [searchReturnInfo]);

  useEffect(() => {
    if (activeSection !== "Explorar" && searchReturnInfo) {
      setSearchReturnInfo(null);
    }
  }, [activeSection, searchReturnInfo]);

  const isViewingCurrentProfile =
    activeSection === "Perfil" &&
    normalizeProfileHandle(activeProfileHandle, CURRENT_PROFILE_HANDLE) ===
      normalizeProfileHandle(CURRENT_PROFILE_HANDLE);

  const sharedProps = {
    activeSection,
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
        }}
      />
    );
  }

  const homeViewState = getViewState("home", defaultHomeState);
  const shouldRenderComposerHost = pendingComposer || Boolean(composerReturnInfo);

  let mainView = (
    <HomePage
      {...sharedProps}
      shouldOpenComposer={pendingComposer}
      composerPresetPost={composerPresetPost}
      onComposerIntentHandled={handleComposerIntentHandled}
      onComposerClosed={handleComposerClosed}
      initialScrollTop={homeViewState.scrollTop ?? 0}
      initialSelectedPostId={homeViewState.selectedPostId ?? null}
      onRememberState={rememberHomeStateHandler}
      composerForumContext={composerForumContext}
    />
  );

  if (activeSection === "Explorar") {
    const exploreViewState = getViewState("explore", defaultExploreState);
    const exploreSearchViewState = getViewState(
      "explore-search",
      defaultExploreSearchState
    );

    if (activeTrendId) {
      const trendViewState = getViewState(trendStateId, defaultTrendState);
      mainView = (
        <TrendDetailPage
          {...sharedProps}
          trendId={activeTrendId}
          onRequestAddNews={handleRequestAddNews}
          onCloseTrend={handleCloseTrend}
          initialScrollTop={trendViewState.scrollTop ?? 0}
          initialSelectedPostId={trendViewState.selectedPostId ?? null}
          onRememberState={rememberTrendStateHandler ?? undefined}
        />
      );
    } else {
      mainView = (
        <ExplorePage
          {...sharedProps}
          onRequestAddNews={handleRequestAddNews}
          onOpenTrend={handleOpenTrend}
          initialActiveTab={exploreViewState.activeTab}
          initialScrollTop={exploreViewState.scrollTop}
          initialSearchState={exploreSearchViewState}
          onRememberState={handleRememberExploreState}
          onRememberSearchState={handleRememberExploreSearchState}
          pendingSearchQuery={pendingSearchQuery}
          onPendingSearchHandled={handlePendingSearchHandled}
          pendingSearchInput={pendingExploreSearchInput}
          onPendingSearchInputHandled={handlePendingExploreSearchInputHandled}
          onExitSearch={handleExploreSearchExit}
        />
      );
    }
  } else if (activeSection === "Siguiendo") {
    const followingViewState = getViewState("following", defaultFollowingState);
    mainView = (
      <SiguiendoPage
        {...sharedProps}
        initialScrollTop={followingViewState.scrollTop ?? 0}
        onRememberState={rememberFollowingStateHandler}
      />
    );
  } else if (activeSection === "Historial") {
    const historyViewState = getViewState("history", defaultHistoryState);
    mainView = (
      <HistorialPage
        {...sharedProps}
        initialActiveTab={historyViewState.activeTab ?? "posts"}
        initialScrollTop={historyViewState.scrollTop ?? 0}
        initialSelectedPostId={historyViewState.selectedPostId ?? null}
        onRememberState={rememberHistoryStateHandler}
      />
    );
  } else if (activeSection === "Notificaciones") {
    const notificationsViewState = getViewState(
      "notifications",
      defaultNotificationsState
    );
    mainView = (
      <NotificacionesPage
        {...sharedProps}
        initialActiveTab={notificationsViewState.activeTab ?? "todos"}
        initialScrollTop={notificationsViewState.scrollTop ?? 0}
        onRememberState={rememberNotificationsStateHandler}
      />
    );
  } else if (activeSection === "Listas") {
    const listsViewState = getViewState("lists", defaultListsState);
    mainView = (
      <ListasPage
        {...sharedProps}
        initialScrollTop={listsViewState.scrollTop ?? 0}
        initialActiveListId={listsViewState.activeListId ?? null}
        initialSelectedPostId={listsViewState.selectedPostId ?? null}
        onRememberState={rememberListsStateHandler}
      />
    );
  } else if (activeSection === "Foros") {
    const forosViewState = getViewState("foros", defaultForosState);
    mainView = (
      <ForosPage
        {...sharedProps}
        initialScrollTop={forosViewState.scrollTop ?? 0}
        initialActiveTab={forosViewState.activeTab ?? "inicio"}
        initialActiveForumId={forosViewState.activeForumId ?? null}
        initialSelectedOpinionId={forosViewState.selectedOpinionId ?? null}
        initialSelectedNewsId={forosViewState.selectedNewsId ?? null}
        initialSelectedPostId={forosViewState.selectedPostId ?? null}
        onRememberState={rememberForosStateHandler}
      />
    );
  } else if (activeSection === "Perfil" && activeProfileHandle) {
    const profileStateId = `profile:${activeProfileHandle}`;
    const profileViewState = getViewState(profileStateId, defaultProfileState);
    mainView = (
      <ProfilePage
        {...sharedProps}
        profileHandle={activeProfileHandle}
        fallbackProfile={profileFallbackData}
        initialScrollTop={profileViewState.scrollTop ?? 0}
        initialSelectedPostId={profileViewState.selectedPostId ?? null}
        initialSelectedOpinionId={profileViewState.selectedOpinionId ?? null}
        initialActiveTab={profileViewState.activeTab ?? "posts"}
        onRememberState={rememberProfileState ?? undefined}
        onCloseProfile={handleCloseProfile}
        showProfileBackButton={Boolean(profileReturnInfo)}
      />
    );
  }

  return (
    <PostInteractionProvider
      openPostDetail={handleInteractionOpenPostDetail}
      openOpinionDetail={handleInteractionOpenOpinionDetail}
    >
      <>
        {mainView}
        {shouldRenderComposerHost && activeSection !== "Inicio" ? (
          <HomePage
            {...sharedProps}
            activeSection={activeSection}
            shouldOpenComposer={pendingComposer}
            composerPresetPost={composerPresetPost}
            onComposerIntentHandled={handleComposerIntentHandled}
            onComposerClosed={handleComposerClosed}
            initialScrollTop={homeViewState.scrollTop ?? 0}
            initialSelectedPostId={homeViewState.selectedPostId ?? null}
            onRememberState={rememberHomeStateHandler}
            composerForumContext={composerForumContext}
            renderOnlyComposer
          />
        ) : null}
      </>
    </PostInteractionProvider>
  );
}
