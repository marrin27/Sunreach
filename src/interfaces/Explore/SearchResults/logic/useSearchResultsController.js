import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
} from "react";

import { buildSearchResultsPath } from "../../../../app/next/routing/helpers/viewRouteHelpers";
import { communityVoices } from "../../../../features/explore/repositories/exploreRepository";
import { useAppShell } from "../../../../shared/contexts/AppShellContext";
import { useExploreSearchContext } from "../../../../shared/contexts/ExploreSearchContext";
import { useFeedInteraction } from "../../../../shared/contexts/FeedInteractionContext";
import { useViewStateScope } from "../../../../shared/contexts/ViewStateScopeContext";
import { LIMITS } from "../../../../shared/constants/constants";
import useDetailSelection from "../../../../shared/hooks/useDetailSelection";
import usePersistOnUnmount from "../../../../shared/hooks/usePersistOnUnmount";
import useProfileNavigation from "../../../../shared/hooks/useProfileNavigation";
import useQueryHydration from "../../../../shared/hooks/useQueryHydration";
import useRememberState from "../../../../shared/hooks/useRememberState";
import { useScrollRestore } from "../../../../shared/hooks/useScrollRestore";
import useViewNavigationActions from "../../../../shared/hooks/useViewNavigationActions";
import { getProfileByHandle } from "../../../../shared/repositories/profile/selectors";
import { getInitials } from "../../../../shared/utils/trends";
import useParallelAsideScroll from "../../../../shared/utils/useParallelAsideScroll";
import {
  buildSearchResultDataset,
  getSearchActiveSections,
  selectSearchTabResultSet,
} from "../SearchResults.selectors";
import { createSearchResultsFeedBehaviorContract } from "../SearchResultsFeedAdapter";

export default function useSearchResultsController() {
  const {
    searchValue,
    submittedQuery,
    activeTab,
    onSearchValueChange,
    onSubmitSearch,
    onTabChange,
    onBack,
  } = useExploreSearchContext();
  const viewStateScope = useViewStateScope();
  const resolvedInitialScrollTop = viewStateScope?.initialScrollTop ?? 0;
  const resolvedInitialSelectedNewsId = viewStateScope?.initialSelectedNewsId ?? null;
  const resolvedInitialSearchQuery = viewStateScope?.initialSearchQuery ?? "";
  const resolvedRememberState = viewStateScope?.onRememberState;
  const {
    onNavigateSection,
    onLogout,
    onRequestAddNews,
    onOpenProfile,
  } = useAppShell();
  const resultsScrollRef = useRef(null);
  const contentRegionRef = useRef(null);
  const asideRef = useRef(null);
  const {
    selectedId: selectedNewsId,
    setSelectedId: setSelectedNewsId,
    detailConversationMode,
    openDetail,
    closeDetail,
  } = useDetailSelection({ initialSelectedId: resolvedInitialSelectedNewsId });
  const { openFeedDetail } = useFeedInteraction();

  const { rememberState: rememberSearchHook, didRememberRef, latestScrollTopRef } =
    useScrollRestore({
      scrollContainerRef: resultsScrollRef,
      initialScrollTop: resolvedInitialScrollTop,
      isDetailOpen: !!selectedNewsId,
    });
  const { hydrateOncePerEntity } = useQueryHydration({
    entityId: resolvedInitialSearchQuery || "search-results",
    restoredQuery: resolvedInitialSearchQuery,
  });
  useParallelAsideScroll({ asideRef, scrollContainerRef: contentRegionRef });

  const searchDataset = useMemo(() => buildSearchResultDataset(), []);
  const activeResultSet = useMemo(
    () =>
      selectSearchTabResultSet({
        activeTab,
        dataset: searchDataset,
        maxNews: LIMITS.searchResultsMaxNews,
      }),
    [activeTab, searchDataset]
  );
  const activeSections = useMemo(
    () => getSearchActiveSections({ activeTab, resultSet: activeResultSet }),
    [activeResultSet, activeTab]
  );

  const selectedNews = useMemo(() => {
    if (!selectedNewsId) {
      return null;
    }

    return (activeResultSet.news ?? []).find((news) => news.id === selectedNewsId) ?? null;
  }, [activeResultSet, selectedNewsId]);

  useEffect(() => {
    if (!selectedNewsId) {
      return;
    }

    const stillExists = Object.values(searchDataset).some((set) =>
      (set.news ?? []).some((news) => news.id === selectedNewsId)
    );

    if (!stillExists) {
      setSelectedNewsId(null);
    }
  }, [activeTab, searchDataset, selectedNewsId, setSelectedNewsId]);

  const handleSubmit = useCallback(
    (event) => {
      event.preventDefault();
      onSubmitSearch?.();
    },
    [onSubmitSearch]
  );

  const handleProfileOpen = useProfileNavigation({
    onOpenProfile,
    rememberState: rememberSearchHook,
    originView: "explore-search",
    originSection: "Explorar",
    markRememberedRef: didRememberRef,
  });

  const {
    handleNavigate,
    handleAddNews,
    handleLogout,
  } = useViewNavigationActions({
    rememberState: rememberSearchHook,
    didRememberRef,
    onNavigateSection,
    onRequestAddNews,
    onLogout,
    originView: "explore",
    originSection: "Explorar",
  });

  useEffect(() => {
    hydrateOncePerEntity(() => {
      latestScrollTopRef.current = resolvedInitialScrollTop ?? 0;
    });
  }, [hydrateOncePerEntity, resolvedInitialScrollTop, latestScrollTopRef]);

  const { remember: rememberSearchState } = useRememberState({
    rememberState: rememberSearchHook,
    didRememberRef,
    onRememberState: resolvedRememberState,
    getBasePayload: () => ({
      activeTab,
      selectedNewsId,
      searchQuery: submittedQuery,
    }),
  });

  usePersistOnUnmount({
    didRememberRef,
    persist: rememberSearchState,
  });

  const searchResultsFeedBehaviorContract = useMemo(
    () =>
      createSearchResultsFeedBehaviorContract({
        openFeedDetail,
        originPath: buildSearchResultsPath(submittedQuery),
        rememberSearchState,
        onFallbackDetail: (news, options = {}) => openDetail(news.id, options),
      }),
    [openDetail, openFeedDetail, rememberSearchState, submittedQuery]
  );
  const feedBehaviorContract = useMemo(
    () => ({
      ...searchResultsFeedBehaviorContract,
      onOpenProfile: handleProfileOpen,
    }),
    [handleProfileOpen, searchResultsFeedBehaviorContract]
  );

  const handleCloseNewsDetail = useCallback(() => {
    closeDetail();
  }, [closeDetail]);

  const handleEditNews = useCallback(() => {}, []);

  const featuredSources = useMemo(
    () =>
      communityVoices.map((voice) => ({
        id: voice.id,
        displayName: voice.name,
        handle: voice.handle,
        initials: getInitials(voice.name),
        description: voice.bio,
        avatarColor: voice.accent,
      })),
    []
  );

  const handleFeaturedSourceClick = useCallback(
    (item) => {
      const resolvedProfile = getProfileByHandle(item.handle, item);
      handleProfileOpen(resolvedProfile ?? item);
    },
    [handleProfileOpen]
  );

  return {
    refs: {
      resultsScrollRef,
      contentRegionRef,
      asideRef,
    },
    search: {
      searchValue,
      submittedQuery,
      activeTab,
      onSearchValueChange,
      onTabChange,
      onBack,
      handleSubmit,
    },
    results: {
      activeResultSet,
      activeSections,
      selectedNews,
      detailConversationMode,
    },
    feed: {
      feedBehaviorContract,
      handleCloseNewsDetail,
      handleEditNews,
    },
    sidebarActions: {
      onNavigate: handleNavigate,
      onAddNews: handleAddNews,
      onLogout: handleLogout,
    },
    people: {
      handleProfileOpen,
    },
    aside: {
      featuredSources,
      handleFeaturedSourceClick,
    },
  };
}

