import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

import { buildSearchResultsPath } from "@/application/routing/viewPaths";
import { useFeaturedSources } from "@/features/user";
import {
  listSearchNewsPage,
  listSearchPeoplePage,
} from "@/features/search";
import { useAppShell } from "@/application/appShell/context/AppShellContext";
import { useExploreSearchContext } from "@/interfaces/Explore/SearchResults/context/ExploreSearchContext";
import { usePostInteraction } from "@/components/posts/contexts";
import { useViewStateScope } from "@/application/state/context/ViewStateScopeContext";
import { EXPLORE_LIMITS } from "../../feature-data/explore.limits";
import usePersistOnUnmount from "@/hooks/usePersistOnUnmount";
import useProfileNavigation from "@/hooks/useProfileNavigation";
import useResolvedProfileNavigation from "@/hooks/useResolvedProfileNavigation";
import useQueryHydration from "@/hooks/useQueryHydration";
import useRememberState from "@/hooks/useRememberState";
import { useScrollRestore } from "@/hooks/useScrollRestore";
import useViewNavigationActions from "@/hooks/useViewNavigationActions";
import useParallelAsideScroll from "@/hooks/useParallelAsideScroll";
import {
  buildSearchResultDataset,
  getSearchActiveSections,
  selectSearchTabResultSet,
} from "../feature-data/searchResults.selectors";
import { createSearchResultsPostBehaviorContract } from "../adapters/searchResultsPostAdapter";

const EMPTY_PAGE_STATE = { nextCursor: null, hasMore: false, isLoading: false, error: null };

/**
 * Coordinates the Explore search-results page.
 *
 * The controller combines search context, page memory, scroll restoration,
 * result selectors, profile navigation, post-detail routing, and aside data so
 * the page can stay mostly declarative.
 *
 * @returns {object} Grouped refs, search handlers, result data, post handlers,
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
  const resolvedInitialSearchQuery = viewStateScope?.initialSearchQuery ?? "";
  const resolvedRememberState = viewStateScope?.onRememberState;
  const {
    onNavigateSection,
    onLogout,
    onRequestAddPost,
    onOpenProfile,
  } = useAppShell();
  const resultsScrollRef = useRef(null);
  const contentRegionRef = useRef(null);
  const asideRef = useRef(null);
  const { openPostDetail } = usePostInteraction();
  const { featuredSources, error: featuredSourcesError } = useFeaturedSources();
  const [searchPeopleResults, setSearchPeopleResults] = useState([]);
  const [searchNewsResults, setSearchNewsResults] = useState([]);
  const [peoplePage, setPeoplePage] = useState(EMPTY_PAGE_STATE);
  const [newsPage, setNewsPage] = useState(EMPTY_PAGE_STATE);
  // Query whose results were last settled; derived loading avoids flashing the
  // empty state on the first render of a new query.
  const [settledQuery, setSettledQuery] = useState(null);
  const isLoadingSearch = settledQuery !== submittedQuery;

  const { rememberState: rememberSearchHook, didRememberRef, latestScrollTopRef } =
    useScrollRestore({
      scrollContainerRef: resultsScrollRef,
      initialScrollTop: resolvedInitialScrollTop,
      isDetailOpen: false,
    });
  const { hydrateOncePerEntity } = useQueryHydration({
    entityId: resolvedInitialSearchQuery || "search-results",
    restoredQuery: resolvedInitialSearchQuery,
  });
  useParallelAsideScroll({ asideRef, scrollContainerRef: contentRegionRef });

  useEffect(() => {
    let isActive = true;

    async function loadSearchData() {
      try {
        const [people, news] = await Promise.all([
          listSearchPeoplePage({ query: submittedQuery }),
          listSearchNewsPage({ query: submittedQuery }),
        ]);

        if (!isActive) {
          return;
        }

        setSearchPeopleResults(people.items);
        setSearchNewsResults(news.items);
        setPeoplePage({ ...EMPTY_PAGE_STATE, nextCursor: people.nextCursor, hasMore: people.hasMore });
        setNewsPage({ ...EMPTY_PAGE_STATE, nextCursor: news.nextCursor, hasMore: news.hasMore });
        setSettledQuery(submittedQuery);
      } catch (error) {
        if (isActive) {
          setSearchPeopleResults([]);
          setSearchNewsResults([]);
          setPeoplePage(EMPTY_PAGE_STATE);
          setNewsPage(EMPTY_PAGE_STATE);
          setSettledQuery(submittedQuery);
        }
        console.error("Search results failed to load", error);
      }
    }

    loadSearchData();

    return () => {
      isActive = false;
    };
  }, [submittedQuery]);

  const loadMoreResults = useCallback(
    async ({ page, setPage, setItems, fetchPage }) => {
      if (!page.hasMore || !page.nextCursor || page.isLoading) {
        return;
      }

      setPage((previous) => ({ ...previous, isLoading: true, error: null }));
      try {
        const next = await fetchPage({ query: submittedQuery, cursor: page.nextCursor });
        setItems((previous) => {
          const seen = new Set(previous.map((item) => item.id));
          return [...previous, ...next.items.filter((item) => !seen.has(item.id))];
        });
        setPage({ nextCursor: next.nextCursor, hasMore: next.hasMore, isLoading: false, error: null });
      } catch (error) {
        setPage((previous) => ({ ...previous, isLoading: false, error }));
      }
    },
    [submittedQuery]
  );

  const peopleLoadMore = {
    hasMore: peoplePage.hasMore,
    isLoading: peoplePage.isLoading,
    error: peoplePage.error,
    onLoadMore: () =>
      loadMoreResults({
        page: peoplePage,
        setPage: setPeoplePage,
        setItems: setSearchPeopleResults,
        fetchPage: listSearchPeoplePage,
      }),
  };
  const newsLoadMore = {
    hasMore: newsPage.hasMore,
    isLoading: newsPage.isLoading,
    error: newsPage.error,
    onLoadMore: () =>
      loadMoreResults({
        page: newsPage,
        setPage: setNewsPage,
        setItems: setSearchNewsResults,
        fetchPage: listSearchNewsPage,
      }),
  };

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
        // Pages loaded with "show more" must not be cut off by the first-page cap.
        maxNews: Math.max(EXPLORE_LIMITS.searchResultsMaxNews, searchNewsResults.length),
      }),
    [activeTab, searchDataset, searchNewsResults.length]
  );
  const activeSections = useMemo(
    () => getSearchActiveSections({ activeTab, resultSet: activeResultSet }),
    [activeResultSet, activeTab]
  );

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
    originSection: "Explore",
    markRememberedRef: didRememberRef,
  });

  const {
    handleNavigate,
    handleAddPost,
    handleLogout,
  } = useViewNavigationActions({
    rememberState: rememberSearchHook,
    didRememberRef,
    onNavigateSection,
    onRequestAddPost,
    onLogout,
    originView: "explore",
    originSection: "Explore",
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
      searchQuery: submittedQuery,
    }),
  });

  usePersistOnUnmount({
    didRememberRef,
    persist: rememberSearchState,
  });

  const searchResultsPostBehaviorContract = useMemo(
    () =>
      createSearchResultsPostBehaviorContract({
        openPostDetail,
        originPath: buildSearchResultsPath(submittedQuery),
        rememberSearchState,
      }),
    [openPostDetail, rememberSearchState, submittedQuery]
  );
  const postBehaviorContract = useMemo(
    () => ({
      ...searchResultsPostBehaviorContract,
      onOpenProfile: handleProfileOpen,
    }),
    [handleProfileOpen, searchResultsPostBehaviorContract]
  );

  const handleEditPost = useCallback((news) => {
    if (!news) return;
    handleAddPost({ presetPost: news });
  }, [handleAddPost]);

  const handleOpenProfile = useResolvedProfileNavigation({
    onOpenProfile,
    rememberState: rememberSearchHook,
    originView: "explore-search",
    originSection: "Explore",
    markRememberedRef: didRememberRef,
  });

  const sidebarActions = useMemo(
    () => ({
      onNavigate: handleNavigate,
      onAddPost: handleAddPost,
      onLogout: handleLogout,
    }),
    [handleAddPost, handleLogout, handleNavigate]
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
      isLoadingSearch,
      peopleLoadMore,
      newsLoadMore,
    },
    post: {
      postBehaviorContract,
      handleEditPost,
    },
    sidebarActions,
    people: {
      handleProfileOpen,
    },
    aside: {
      featuredSources,
      featuredSourcesError,
      handleOpenProfile,
    },
  };
}