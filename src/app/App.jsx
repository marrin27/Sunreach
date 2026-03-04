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
import {
  NAVIGATION_DESTINATIONS,
  resolveDestinationId,
  sectionFromDestination,
} from "./navigation/destinationAdapter";
import { useAppNavigationController } from "./navigation/useAppNavigationController";
import { useComposerReturnController } from "./navigation/useComposerReturnController";
import { renderRouteView } from "./navigation/renderers";
import {
  getPathFromSection,
  resolveRouteFromPath,
  sectionFromRoute,
} from "./navigation/sectionRouteAdapter";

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
const defaultHistoryState = { activeTab: "posts", scrollTop: 0, selectedPostId: null };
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
const defaultProfileState = {
  scrollTop: 0,
  selectedPostId: null,
  selectedOpinionId: null,
  activeTab: "posts",
};

function resolveViewFallbackById(viewId) {
  if (!viewId) return defaultHomeState;
  if (viewId.startsWith("trend-")) return defaultTrendState;
  if (viewId === "explore") return defaultExploreState;
  if (viewId === "explore-search") return defaultExploreSearchState;
  if (viewId === "history") return defaultHistoryState;
  if (viewId === "notifications") return defaultNotificationsState;
  if (viewId === "following") return defaultFollowingState;
  if (viewId === "lists") return defaultListsState;
  if (viewId.startsWith("profile:")) return defaultProfileState;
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
  const [activeSection, setActiveSection] = useState(() =>
    resolveSectionFromPath(typeof window !== "undefined" ? window.location.pathname : "/home")
  );
  const [activeTrendId, setActiveTrendId] = useState(null);
  const [pendingSearchQuery, setPendingSearchQuery] = useState(null);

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

  const navigateToPath = useCallback(
    (path, options) => {
      if (!path) return;
      navigate(path, options);
      setCurrentPath(path);
    },
    [navigate]
  );

  const handleOpenOwnProfile = useCallback(() => {
    openOwnProfile();
    navigateToPath(getPathFromSection("Perfil", { profileHandle: CURRENT_PROFILE_HANDLE }));
  }, [navigateToPath, openOwnProfile]);

  const handleOpenProfile = useCallback(
    (profile, options = {}) => {
      if (!profile) return;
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
      navigateToPath(
        getPathFromSection("Explorar", { trendId: returnViewId.replace("trend-", "") })
      );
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

  const composerController = useComposerReturnController({
    activeSection,
    activeProfileHandle,
    activeTrendId,
    rememberViewState,
    navigateToPath,
    getPathFromSection,
    setActiveSection,
    setActiveTrendId,
    setPendingSearchQuery,
    resetProfileNavigation,
    handleOpenProfile,
    getProfileByHandle,
    normalizeProfileHandle,
    currentProfileHandle: CURRENT_PROFILE_HANDLE,
  });

  const navigationController = useAppNavigationController({
    activeSection,
    setActiveSection,
    activeTrendId,
    setActiveTrendId,
    rememberViewState,
    resetProfileNavigation,
    navigateToPath,
    getPathFromSection,
    handleOpenOwnProfile,
    resolveDestinationId,
    sectionFromDestination,
    navigationDestinations: NAVIGATION_DESTINATIONS,
    defaultForosState,
    normalizeProfileHandle,
    activeProfileHandle,
    currentProfileHandle: CURRENT_PROFILE_HANDLE,
    handleOpenProfile,
    getProfileByHandle,
    clearComposerReturnContext: () => composerController.resetComposerState(),
    clearComposerForumContext: () => composerController.resetComposerState(),
    setPendingComposer: (value) => {
      if (!value) {
        composerController.handleComposerIntentHandled();
      }
    },
    pendingSearchQuery,
    setPendingSearchQuery,
  });

  useEffect(() => {
    function handleStorage() {
      setIsAuthenticated(Boolean(localStorage.getItem("token")));
    }

    window.addEventListener("storage", handleStorage);
    return () => window.removeEventListener("storage", handleStorage);
  }, []);

  useEffect(() => {
    const syncPathFromBrowser = () => {
      if (typeof window === "undefined") return;
      setCurrentPath(window.location.pathname);
    };

    window.addEventListener("popstate", syncPathFromBrowser);
    return () => window.removeEventListener("popstate", syncPathFromBrowser);
  }, []);

  useEffect(() => {
    if (!isAuthenticated) {
      setActiveSection("Inicio");
      composerController.resetComposerState();
      setActiveTrendId(null);
      setPendingSearchQuery(null);
      navigationController.clearSearchFlow();
      resetProfileNavigation();
    }
  }, [isAuthenticated, navigationController, composerController, resetProfileNavigation]);

  useEffect(() => {
    if (!isAuthenticated) return;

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

  useEffect(() => {
    if (activeSection !== "Explorar" && activeTrendId) {
      setActiveTrendId(null);
    }
  }, [activeSection, activeTrendId]);

  useEffect(() => {
    if (!isAuthenticated) return;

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
    composerController.resetComposerState();
    setActiveTrendId(null);
    setPendingSearchQuery(null);
    resetViewStateRegistry();
    navigationController.clearSearchFlow();
    resetProfileNavigation();
  };

  const resolvedActiveSection = sectionFromRoute(routeInfo);
  const isViewingCurrentProfile =
    resolvedActiveSection === "Perfil" &&
    normalizeProfileHandle(activeProfileHandle, CURRENT_PROFILE_HANDLE) ===
      normalizeProfileHandle(CURRENT_PROFILE_HANDLE);

  const appShellValue = {
    activeSection: resolvedActiveSection,
    onNavigateSection: navigationController.handleNavigateSection,
    onLogout: handleLogout,
    onOpenProfile: handleOpenProfile,
    onCloseProfile: handleCloseProfile,
    isProfileNavActive: isViewingCurrentProfile,
    onRequestAddNews: composerController.handleRequestAddNews,
    onSubmitGlobalSearch: navigationController.handleSubmitGlobalSearch,
    onPrefillExploreSearch: navigationController.handlePrefillExploreSearch,
    pendingSearchQuery: navigationController.pendingSearchQuery,
    pendingSearchInput: navigationController.pendingExploreSearchInput,
    onPendingSearchHandled: navigationController.handlePendingSearchHandled,
    onPendingSearchInputHandled:
      navigationController.handlePendingExploreSearchInputHandled,
    onExitExploreSearch: navigationController.handleExploreSearchExit,
  };

  const handleInteractionOpenPostDetail = useCallback(
    (post) => {
      const postId = post?.id ?? null;
      if (!postId) return;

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
        rememberViewState("foros", {
          selectedPostId: postId,
          selectedOpinionId: null,
          selectedNewsId: null,
        });
        return;
      }
      rememberViewState("home", { selectedPostId: postId });
    },
    [activeProfileHandle, activeSection, activeTrendId, rememberViewState]
  );

  const handleInteractionOpenOpinionDetail = useCallback(
    (opinion) => {
      const opinionId = opinion?.id ?? null;
      if (!opinionId) return;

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

  const rememberProfileStateHandler = useCallback(
    (profileHandle, snapshot) => {
      if (!profileHandle) return;
      rememberViewState(`profile:${profileHandle}`, snapshot);
    },
    [rememberViewState]
  );

  const trendStateId = activeTrendId ? `trend-${activeTrendId}` : null;
  const rememberTrendStateHandler = useMemo(
    () => (trendStateId ? (snapshot) => rememberViewState(trendStateId, snapshot) : null),
    [rememberViewState, trendStateId]
  );
  const rememberProfileState = useMemo(
    () =>
      activeProfileHandle
        ? (snapshot) => rememberProfileStateHandler(activeProfileHandle, snapshot)
        : null,
    [activeProfileHandle, rememberProfileStateHandler]
  );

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
      onComposerIntentHandled: composerController.handleComposerIntentHandled,
      onComposerClosed: composerController.handleComposerClosed,
      onOpenTrend: navigationController.handleOpenTrend,
      onCloseTrend: navigationController.handleCloseTrend,
      rememberHomeState: (snapshot) => rememberViewState("home", snapshot),
      rememberExploreState: (snapshot) => rememberViewState("explore", snapshot),
      rememberExploreSearchState: (snapshot) => rememberViewState("explore-search", snapshot),
      rememberFollowingState: (snapshot) => rememberViewState("following", snapshot),
      rememberHistoryState: (snapshot) => rememberViewState("history", snapshot),
      rememberNotificationsState: (snapshot) => rememberViewState("notifications", snapshot),
      rememberListsState: (snapshot) => rememberViewState("lists", snapshot),
      rememberForosState: (snapshot) => rememberViewState("foros", snapshot),
      rememberProfileState: rememberProfileState ?? undefined,
      rememberTrendState: rememberTrendStateHandler ?? undefined,
    },
    state: {
      pendingComposer: composerController.pendingComposer,
      composerPresetPost: composerController.composerPresetPost,
      composerForumContext: composerController.composerForumContext,
      activeProfileHandle,
      profileFallbackData,
      profileReturnInfo,
    },
  });

  const shouldRenderComposerHost =
    composerController.pendingComposer || Boolean(composerController.composerReturnInfo);

  return (
    <ProfileNavigationProvider
      value={{
        activeProfileHandle,
        profileFallbackData,
        profileReturnInfo,
        openOwnProfile: handleOpenOwnProfile,
        openProfile: handleOpenProfile,
        closeProfile: handleCloseProfile,
        resetProfileNavigation,
      }}
    >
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
                  shouldOpenComposer={composerController.pendingComposer}
                  composerPresetPost={composerController.composerPresetPost}
                  onComposerIntentHandled={composerController.handleComposerIntentHandled}
                  onComposerClosed={composerController.handleComposerClosed}
                  composerForumContext={composerController.composerForumContext}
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
