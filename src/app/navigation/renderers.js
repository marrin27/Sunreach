import HomePage from "../../interfaces/Home";
import ExplorePage from "../../interfaces/Explore";
import SiguiendoPage from "../../interfaces/Siguiendo";
import ProfilePage from "../../interfaces/Profile";
import HistorialPage from "../../interfaces/Historial";
import NotificacionesPage from "../../interfaces/Notificaciones";
import ListasPage from "../../interfaces/Listas";
import ForosPage from "../../interfaces/Foros";
import TrendDetailPage from "../../interfaces/Explore/TrendDetail";
import { ViewStateScopeProvider } from "../../shared/contexts/ViewStateScopeContext";

export function renderRouteView({
  routeInfo,
  getViewState,
  defaults,
  handlers,
  state,
}) {
  const {
    pendingComposer,
    composerPresetPost,
    composerForumContext,
    activeProfileHandle,
    profileFallbackData,
    profileReturnInfo,
  } = state;

  const {
    onComposerIntentHandled,
    onComposerClosed,
    onOpenTrend,
    onCloseTrend,
    rememberHomeState,
    rememberExploreState,
    rememberExploreSearchState,
    rememberFollowingState,
    rememberHistoryState,
    rememberNotificationsState,
    rememberListsState,
    rememberForosState,
    rememberProfileState,
    rememberTrendState,
  } = handlers;

  const homeViewState = getViewState("home", defaults.home);
  const homeScopeValue = {
    routeKey: "home",
    initialScrollTop: homeViewState.scrollTop ?? 0,
    initialSelectedPostId: homeViewState.selectedPostId ?? null,
    onRememberState: rememberHomeState,
  };

  if (routeInfo.routeKey === "home") {
    return {
      homeScopeValue,
      mainView: (
        <ViewStateScopeProvider value={homeScopeValue}>
          <HomePage
            shouldOpenComposer={pendingComposer}
            composerPresetPost={composerPresetPost}
            onComposerIntentHandled={onComposerIntentHandled}
            onComposerClosed={onComposerClosed}
            composerForumContext={composerForumContext}
          />
        </ViewStateScopeProvider>
      ),
    };
  }

  if (routeInfo.routeKey.startsWith("trend-")) {
    const trendViewState = getViewState(routeInfo.routeKey, defaults.trend);
    const trendScopeValue = {
      routeKey: routeInfo.routeKey,
      initialScrollTop: trendViewState.scrollTop ?? 0,
      initialSelectedPostId: trendViewState.selectedPostId ?? null,
      onRememberState: rememberTrendState,
    };

    return {
      homeScopeValue,
      mainView: (
        <ViewStateScopeProvider value={trendScopeValue}>
          <TrendDetailPage trendId={routeInfo.params.id} onCloseTrend={onCloseTrend} />
        </ViewStateScopeProvider>
      ),
    };
  }

  if (routeInfo.routeKey === "explore") {
    const exploreViewState = getViewState("explore", defaults.explore);
    const exploreSearchViewState = getViewState(
      "explore-search",
      defaults.exploreSearch
    );
    const exploreScopeValue = {
      routeKey: "explore",
      initialActiveTab: exploreViewState.activeTab,
      initialScrollTop: exploreViewState.scrollTop,
      initialSearchState: exploreSearchViewState,
      onRememberState: rememberExploreState,
      onRememberSearchState: rememberExploreSearchState,
    };

    return {
      homeScopeValue,
      mainView: (
        <ViewStateScopeProvider value={exploreScopeValue}>
          <ExplorePage onOpenTrend={onOpenTrend} />
        </ViewStateScopeProvider>
      ),
    };
  }

  if (routeInfo.routeKey === "following") {
    const followingViewState = getViewState("following", defaults.following);
    const followingScopeValue = {
      routeKey: "following",
      initialScrollTop: followingViewState.scrollTop ?? 0,
      onRememberState: rememberFollowingState,
    };
    return {
      homeScopeValue,
      mainView: (
        <ViewStateScopeProvider value={followingScopeValue}>
          <SiguiendoPage />
        </ViewStateScopeProvider>
      ),
    };
  }

  if (routeInfo.routeKey === "history") {
    const historyViewState = getViewState("history", defaults.history);
    const historyScopeValue = {
      routeKey: "history",
      initialActiveTab: historyViewState.activeTab ?? "posts",
      initialScrollTop: historyViewState.scrollTop ?? 0,
      initialSelectedPostId: historyViewState.selectedPostId ?? null,
      onRememberState: rememberHistoryState,
    };
    return {
      homeScopeValue,
      mainView: (
        <ViewStateScopeProvider value={historyScopeValue}>
          <HistorialPage />
        </ViewStateScopeProvider>
      ),
    };
  }

  if (routeInfo.routeKey === "notifications") {
    const notificationsViewState = getViewState("notifications", defaults.notifications);
    const notificationsScopeValue = {
      routeKey: "notifications",
      initialActiveTab: notificationsViewState.activeTab ?? "todos",
      initialScrollTop: notificationsViewState.scrollTop ?? 0,
      onRememberState: rememberNotificationsState,
    };
    return {
      homeScopeValue,
      mainView: (
        <ViewStateScopeProvider value={notificationsScopeValue}>
          <NotificacionesPage />
        </ViewStateScopeProvider>
      ),
    };
  }

  if (routeInfo.routeKey === "lists") {
    const listsViewState = getViewState("lists", defaults.lists);
    const listsScopeValue = {
      routeKey: "lists",
      initialScrollTop: listsViewState.scrollTop ?? 0,
      initialActiveListId: listsViewState.activeListId ?? null,
      initialSelectedPostId: listsViewState.selectedPostId ?? null,
      onRememberState: rememberListsState,
    };
    return {
      homeScopeValue,
      mainView: (
        <ViewStateScopeProvider value={listsScopeValue}>
          <ListasPage />
        </ViewStateScopeProvider>
      ),
    };
  }

  if (routeInfo.routeKey === "foros") {
    const forosViewState = getViewState("foros", defaults.foros);
    const forosScopeValue = {
      routeKey: "foros",
      initialScrollTop: forosViewState.scrollTop ?? 0,
      initialActiveTab: forosViewState.activeTab ?? "inicio",
      initialActiveForumId: forosViewState.activeForumId ?? null,
      initialSelectedOpinionId: forosViewState.selectedOpinionId ?? null,
      initialSelectedNewsId: forosViewState.selectedNewsId ?? null,
      initialSelectedPostId: forosViewState.selectedPostId ?? null,
      onRememberState: rememberForosState,
    };
    return {
      homeScopeValue,
      mainView: (
        <ViewStateScopeProvider value={forosScopeValue}>
          <ForosPage />
        </ViewStateScopeProvider>
      ),
    };
  }

  if (routeInfo.routeKey.startsWith("profile:") && activeProfileHandle) {
    const profileViewState = getViewState(routeInfo.routeKey, defaults.profile);
    const profileScopeValue = {
      routeKey: routeInfo.routeKey,
      initialScrollTop: profileViewState.scrollTop ?? 0,
      initialSelectedPostId: profileViewState.selectedPostId ?? null,
      initialSelectedOpinionId: profileViewState.selectedOpinionId ?? null,
      initialActiveTab: profileViewState.activeTab ?? "posts",
      onRememberState: rememberProfileState,
    };

    return {
      homeScopeValue,
      mainView: (
        <ViewStateScopeProvider value={profileScopeValue}>
          <ProfilePage
            profileHandle={activeProfileHandle}
            fallbackProfile={profileFallbackData}
            showProfileBackButton={Boolean(profileReturnInfo)}
          />
        </ViewStateScopeProvider>
      ),
    };
  }

  return {
    homeScopeValue,
    mainView: (
      <ViewStateScopeProvider value={homeScopeValue}>
        <HomePage
          shouldOpenComposer={pendingComposer}
          composerPresetPost={composerPresetPost}
          onComposerIntentHandled={onComposerIntentHandled}
          onComposerClosed={onComposerClosed}
          composerForumContext={composerForumContext}
        />
      </ViewStateScopeProvider>
    ),
  };
}
