import { useCallback, useMemo } from "react";
import { fromLegacySelectionFields } from "../../shared/navigation/feedSelection";

export const defaultHomeState = {
  scrollTop: 0,
  selectedFeedEntity: null,
  feedSelection: null,
  selectedPostId: null,
  selectedMediaId: null,
};
export const defaultExploreState = { activeTab: "para-ti", scrollTop: 0 };
export const defaultExploreSearchState = {
  activeTab: "top",
  scrollTop: 0,
  selectedFeedEntity: null,
  feedSelection: null,
  selectedPostId: null,
  searchQuery: "",
};
export const defaultFollowingState = { scrollTop: 0 };
export const defaultTrendState = { scrollTop: 0, selectedFeedEntity: null, feedSelection: null, selectedPostId: null };
export const defaultHistoryState = {
  activeTab: "posts",
  scrollTop: 0,
  selectedFeedEntity: null,
  feedSelection: null,
  selectedPostId: null,
};
export const defaultNotificationsState = { activeTab: "todos", scrollTop: 0 };
export const defaultListsState = {
  scrollTop: 0,
  activeListId: null,
  selectedFeedEntity: null,
  feedSelection: null,
  selectedPostId: null,
};
export const defaultForosState = {
  activeTab: "inicio",
  scrollTop: 0,
  activeForumId: null,
  selectedFeedEntity: null,
  feedSelection: null,
  selectedOpinionId: null,
  selectedNewsId: null,
  selectedPostId: null,
};
export const defaultProfileState = {
  scrollTop: 0,
  selectedFeedEntity: null,
  feedSelection: null,
  selectedPostId: null,
  selectedOpinionId: null,
  activeTab: "posts",
};

export function resolveViewFallbackById(viewId) {
  if (!viewId) return defaultHomeState;
  if (viewId.startsWith("trend-")) return defaultTrendState;
  if (viewId === "explore") return defaultExploreState;
  if (viewId === "explore-search") return defaultExploreSearchState;
  if (viewId === "history") return defaultHistoryState;
  if (viewId === "notifications") return defaultNotificationsState;
  if (viewId === "following") return defaultFollowingState;
  if (viewId === "foros") return defaultForosState;
  if (viewId === "lists") return defaultListsState;
  if (viewId.startsWith("profile:")) return defaultProfileState;
  return defaultHomeState;
}



export function useAppViewStateStore({
  getViewState,
  rememberViewState,
  routeInfo,
  activeTrendId,
  activeProfileHandle,
}) {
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

  const homeSelection =
    homeViewState.feedSelection ?? homeViewState.selectedFeedEntity ?? fromLegacySelectionFields(homeViewState);

  const homeScopeValue = {
    routeKey: "home",
    initialScrollTop: homeViewState.scrollTop ?? 0,
    selectedFeedEntity: homeSelection,
    feedSelection: homeSelection,
    // @deprecated Compat temporal para vistas legacy.
    initialSelectedPostId: routeInfo.params.postId ?? homeViewState.selectedPostId ?? null,
    initialSelectedMediaId: routeInfo.params.mediaId ?? homeViewState.selectedMediaId ?? null,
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

  return {
    homeScopeValue,
    exploreViewState,
    exploreSearchViewState,
    trendViewState,
    forosViewState,
    followingViewState,
    historyViewState,
    notificationsViewState,
    listsViewState,
    profileViewState,
    rememberTrendStateHandler,
    rememberProfileState,
  };
}
