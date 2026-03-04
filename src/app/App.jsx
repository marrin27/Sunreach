import { useCallback, useEffect, useMemo, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import HomePage from "../interfaces/Home";
import LoginPage from "../interfaces/Login";
import ExplorePage from "../interfaces/Explore";
import SiguiendoPage from "../interfaces/Siguiendo";
import ProfilePage from "../interfaces/Profile";
import HistorialPage from "../interfaces/Historial";
import NotificacionesPage from "../interfaces/Notificaciones";
import ListasPage from "../interfaces/Listas";
import ForosPage from "../interfaces/Foros";
import TrendDetailPage from "../interfaces/Explore/TrendDetail";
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
import { useAppRoutes } from "./routes";
import {
  buildOpinionPath,
  buildPostPath,
} from "./navigation/detailRoutes.config";
import {
  getPathFromSection,
  getRouteStateFromPath,
  normalizeAppPath,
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
  const location = useLocation();
  const currentPath = normalizeAppPath(location.pathname);
  const routeInfo = useMemo(() => getRouteStateFromPath(currentPath), [currentPath]);

  const [isAuthenticated, setIsAuthenticated] = useState(() =>
    Boolean(typeof window !== "undefined" && localStorage.getItem("token"))
  );
  const [activeSection, setActiveSection] = useState(routeInfo.sectionId);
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

    const sectionFromUrl = routeInfo.sectionId;
    setActiveSection(sectionFromUrl);

    if (routeInfo.routeKey.startsWith("trend-")) {
      setActiveTrendId(routeInfo.params.trendId ?? null);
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

  const resolvedActiveSection = routeInfo.sectionId;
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
      const postId = post?.routeId ?? post?.id ?? null;
      if (!postId) return;

      navigateToPath(buildPostPath(postId));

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
    [activeProfileHandle, activeSection, activeTrendId, navigateToPath, rememberViewState]
  );

  const handleInteractionOpenOpinionDetail = useCallback(
    (opinion) => {
      const opinionId = opinion?.routeId ?? opinion?.id ?? null;
      if (!opinionId) return;

      navigateToPath(buildOpinionPath(opinionId));

      if (activeSection === "Foros") {
        rememberViewState("foros", { selectedOpinionId: opinionId, selectedNewsId: null });
        return;
      }

      if (activeSection === "Perfil" && activeProfileHandle) {
        rememberViewState(`profile:${activeProfileHandle}`, { selectedOpinionId: opinionId });
      }
    },
    [activeProfileHandle, activeSection, navigateToPath, rememberViewState]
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

  const homeViewState = getViewState("home", defaultHomeState);
  const homeScopeValue = {
    routeKey: "home",
    initialScrollTop: homeViewState.scrollTop ?? 0,
    initialSelectedPostId: routeInfo.params.postId ?? homeViewState.selectedPostId ?? null,
    onRememberState: (snapshot) => rememberViewState("home", snapshot),
  };

  const exploreViewState = getViewState("explore", defaultExploreState);
  const exploreSearchViewState = getViewState("explore-search", defaultExploreSearchState);
  const forosViewState = getViewState("foros", defaultForosState);
  const followingViewState = getViewState("following", defaultFollowingState);
  const historyViewState = getViewState("history", defaultHistoryState);
  const notificationsViewState = getViewState("notifications", defaultNotificationsState);
  const listsViewState = getViewState("lists", defaultListsState);
  const trendViewState = routeInfo.routeKey.startsWith("trend-")
    ? getViewState(routeInfo.routeKey, defaultTrendState)
    : defaultTrendState;
  const profileViewState =
    routeInfo.routeKey.startsWith("profile:") && activeProfileHandle
      ? getViewState(routeInfo.routeKey, defaultProfileState)
      : defaultProfileState;

  const routedView = useAppRoutes({
    home: (
      <ViewStateScopeProvider value={homeScopeValue}>
        <HomePage
          shouldOpenComposer={composerController.pendingComposer}
          composerPresetPost={composerController.composerPresetPost}
          onComposerIntentHandled={composerController.handleComposerIntentHandled}
          onComposerClosed={composerController.handleComposerClosed}
          composerForumContext={composerController.composerForumContext}
        />
      </ViewStateScopeProvider>
    ),
    explorar: (
      <ViewStateScopeProvider
        value={{
          routeKey: "explore",
          initialActiveTab: exploreViewState.activeTab,
          initialScrollTop: exploreViewState.scrollTop,
          initialSearchState: exploreSearchViewState,
          onRememberState: (snapshot) => rememberViewState("explore", snapshot),
          onRememberSearchState: (snapshot) => rememberViewState("explore-search", snapshot),
        }}
      >
        <ExplorePage onOpenTrend={navigationController.handleOpenTrend} />
      </ViewStateScopeProvider>
    ),
    trendDetail: (
      <ViewStateScopeProvider
        value={{
          routeKey: routeInfo.routeKey,
          initialScrollTop: trendViewState.scrollTop ?? 0,
          initialSelectedPostId: trendViewState.selectedPostId ?? null,
          onRememberState: rememberTrendStateHandler,
        }}
      >
        <TrendDetailPage
          trendId={routeInfo.params.trendId}
          onCloseTrend={navigationController.handleCloseTrend}
        />
      </ViewStateScopeProvider>
    ),
    foros: (
      <ViewStateScopeProvider
        value={{
          routeKey: "foros",
          initialScrollTop: forosViewState.scrollTop ?? 0,
          initialActiveTab: forosViewState.activeTab ?? "inicio",
          initialActiveForumId: routeInfo.params.forumId ?? forosViewState.activeForumId ?? null,
          initialSelectedOpinionId: routeInfo.params.opinionId ?? forosViewState.selectedOpinionId ?? null,
          initialSelectedNewsId: forosViewState.selectedNewsId ?? null,
          initialSelectedPostId: forosViewState.selectedPostId ?? null,
          onRememberState: (snapshot) => rememberViewState("foros", snapshot),
        }}
      >
        <ForosPage />
      </ViewStateScopeProvider>
    ),
    siguiendo: (
      <ViewStateScopeProvider
        value={{
          routeKey: "following",
          initialScrollTop: followingViewState.scrollTop ?? 0,
          onRememberState: (snapshot) => rememberViewState("following", snapshot),
        }}
      >
        <SiguiendoPage />
      </ViewStateScopeProvider>
    ),
    historial: (
      <ViewStateScopeProvider
        value={{
          routeKey: "history",
          initialActiveTab: historyViewState.activeTab ?? "posts",
          initialScrollTop: historyViewState.scrollTop ?? 0,
          initialSelectedPostId: historyViewState.selectedPostId ?? null,
          onRememberState: (snapshot) => rememberViewState("history", snapshot),
        }}
      >
        <HistorialPage />
      </ViewStateScopeProvider>
    ),
    notificaciones: (
      <ViewStateScopeProvider
        value={{
          routeKey: "notifications",
          initialActiveTab: notificationsViewState.activeTab ?? "todos",
          initialScrollTop: notificationsViewState.scrollTop ?? 0,
          onRememberState: (snapshot) => rememberViewState("notifications", snapshot),
        }}
      >
        <NotificacionesPage />
      </ViewStateScopeProvider>
    ),
    listas: (
      <ViewStateScopeProvider
        value={{
          routeKey: "lists",
          initialScrollTop: listsViewState.scrollTop ?? 0,
          initialActiveListId: routeInfo.params.listId ?? listsViewState.activeListId ?? null,
          initialSelectedPostId: listsViewState.selectedPostId ?? null,
          onRememberState: (snapshot) => rememberViewState("lists", snapshot),
        }}
      >
        <ListasPage />
      </ViewStateScopeProvider>
    ),
    perfil:
      routeInfo.routeKey.startsWith("profile:") && activeProfileHandle ? (
        <ViewStateScopeProvider
          value={{
            routeKey: routeInfo.routeKey,
            initialScrollTop: profileViewState.scrollTop ?? 0,
            initialSelectedPostId: profileViewState.selectedPostId ?? null,
            initialSelectedOpinionId: profileViewState.selectedOpinionId ?? null,
            initialActiveTab: routeInfo.params.tab ?? profileViewState.activeTab ?? "posts",
            onRememberState: rememberProfileState,
          }}
        >
          <ProfilePage
            profileHandle={activeProfileHandle}
            fallbackProfile={profileFallbackData}
            showProfileBackButton={Boolean(profileReturnInfo)}
          />
        </ViewStateScopeProvider>
      ) : null,
  });

  const shouldRenderComposerHost =
    composerController.pendingComposer || Boolean(composerController.composerReturnInfo);

  if (!isAuthenticated) {
    return (
      <LoginPage
        onLogin={() => {
          setIsAuthenticated(true);
          const restoredPath = getRouteStateFromPath(currentPath).path;
          navigateToPath(restoredPath ?? SECTION_PATHS.Inicio);
        }}
      />
    );
  }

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
            {routedView}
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
