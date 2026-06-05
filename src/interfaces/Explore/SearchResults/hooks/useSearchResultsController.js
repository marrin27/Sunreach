import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

import { buildSearchResultsPath } from "@/application/navigation/viewPaths";
import {
  communityVoices,
  listCommunityVoices,
} from "../../../../features/explore/repositories/explore.repository";
import {
  SEARCH_NEWS_RESULTS,
  SEARCH_PEOPLE_RESULTS,
  listSearchNewsResults,
  listSearchPeopleResults,
} from "../../../../features/search/repositories/search.repository";
import { useAppShell } from "@/application/appShell/context/AppShellContext";
import { useExploreSearchContext } from "@/interfaces/Explore/SearchResults/context/ExploreSearchContext";
import { useFeedInteraction } from "@/components/feeds/behavior/context/FeedInteractionContext";
import { useViewStateScope } from "@/application/state/context/ViewStateScopeContext";
import { EXPLORE_LIMITS } from "../../feature-data/explore.limits";
import useDetailSelection from "../../../../hooks/useDetailSelection";
import usePersistOnUnmount from "../../../../hooks/usePersistOnUnmount";
import useProfileNavigation from "../../../../hooks/useProfileNavigation";
import useQueryHydration from "../../../../hooks/useQueryHydration";
import useRememberState from "../../../../hooks/useRememberState";
import { useScrollRestore } from "../../../../hooks/useScrollRestore";
import useViewNavigationActions from "../../../../hooks/useViewNavigationActions";
import { getProfileByHandle } from "../../../../repositories/profile/selectors";
import { getInitials } from "../../../../utils/text";
import useParallelAsideScroll from "../../../../hooks/useParallelAsideScroll";
import {
  buildSearchResultDataset,
  getSearchActiveSections,
  selectSearchTabResultSet,
} from "../feature-data/searchResults.selectors";
import { createSearchResultsFeedBehaviorContract } from "../adapters/searchResultsFeedAdapter";

/**
 * Coordinates the Explore search-results page.
 *
 * The controller combines search context, page memory, scroll restoration,
 * result selectors, profile navigation, feed-detail routing, and aside data so
 * the page can stay mostly declarative.
 *
 * @returns {object} Grouped refs, search handlers, result data, feed handlers,
 * sidebar actions, people actions, and aside data.
 */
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
  const [searchPeopleResults, setSearchPeopleResults] = useState(SEARCH_PEOPLE_RESULTS);
  const [searchNewsResults, setSearchNewsResults] = useState(SEARCH_NEWS_RESULTS);
  const [featuredSourceVoices, setFeaturedSourceVoices] = useState(communityVoices);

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

  useEffect(() => {
    let isActive = true;

    async function loadSearchData() {
      const [people, news, voices] = await Promise.all([
        listSearchPeopleResults(),
        listSearchNewsResults(),
        listCommunityVoices(),
      ]);

      if (!isActive) {
        return;
      }

      setSearchPeopleResults(people);
      setSearchNewsResults(news);
      setFeaturedSourceVoices(voices);
    }

    loadSearchData();

    return () => {
      isActive = false;
    };
  }, []);

  const searchDataset = useMemo(
    () =>
      buildSearchResultDataset({
        people: searchPeopleResults,
        news: searchNewsResults,
      }),
    [searchNewsResults, searchPeopleResults]
  );
  const activeResultSet = useMemo(
    () =>
      selectSearchTabResultSet({
        activeTab,
        dataset: searchDataset,
        maxNews: EXPLORE_LIMITS.searchResultsMaxNews,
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
      featuredSourceVoices.map((voice) => ({
        id: voice.id,
        displayName: voice.name,
        handle: voice.handle,
        initials: getInitials(voice.name),
        description: voice.bio,
        avatarColor: voice.accent,
      })),
    [featuredSourceVoices]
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

