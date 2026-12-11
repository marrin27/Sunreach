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
  listSearchNewsResults,
  listSearchPeopleResults,
} from "@/features/search/repositories/search.repository";
import { useAppShell } from "@/application/appShell/context/AppShellContext";
import { useExploreSearchContext } from "@/interfaces/Explore/SearchResults/context/ExploreSearchContext";
import { usePostInteraction } from "@/components/posts/behavior/contexts/PostInteractionContext";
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
          listSearchPeopleResults({ query: submittedQuery }),
          listSearchNewsResults({ query: submittedQuery }),
        ]);

        if (!isActive) {
          return;
        }

        setSearchPeopleResults(people);
        setSearchNewsResults(news);
        setSettledQuery(submittedQuery);
      } catch (error) {
        if (isActive) {
          setSearchPeopleResults([]);
          setSearchNewsResults([]);
          setSettledQuery(submittedQuery);
        }
        // eslint-disable-next-line no-console
        console.error("Search results failed to load", error);
      }
    }

    loadSearchData();

    return () => {
      isActive = false;
    };
  }, [submittedQuery]);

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