import { useCallback } from "react";

/**
 * Owns Explore tab and search orchestration: tab selection, search input,
 * submitted query, and view-memory persistence.
 *
 * This is the single place where those three concerns meet for the Explore
 * overview. Pure repository reads, search-suggestion UI state, and derived
 * data stay in `useExploreController`; this hook only decides *where* the
 * user goes and what the view remembers.
 *
 * @param {object} params
 * @param {Function} params.setActiveTab Overview tab setter.
 * @param {Function} params.setSearchInputValue Search input setter.
 * @param {Function} params.setSubmittedQuery Submitted query setter.
 * @param {Function} params.rememberExploreState Persists Explore view state.
 * @param {Function} params.navigate App navigation callback.
 * @param {Function} params.buildExploreTabPath Builds the route path for a tab.
 * @param {Function} params.buildSearchResultsPath Builds the search-results path.
 * @param {string} params.activeTab Current active tab.
 * @param {string} params.searchInputValue Current search input value.
 * @returns {object} Tab and search orchestration handlers.
 */
export default function useExploreTabState({
  setActiveTab,
  setSearchInputValue,
  setSubmittedQuery,
  rememberExploreState,
  navigate,
  buildExploreTabPath,
  buildSearchResultsPath,
  activeTab,
  searchInputValue,
}) {
  const handleSelectTab = useCallback(
    (tabId) => {
      if (!tabId || tabId === activeTab) {
        return;
      }

      setActiveTab(tabId);
      setSearchInputValue("");
      setSubmittedQuery("");
      rememberExploreState({ activeTab: tabId }, { markRemembered: true });
      navigate(buildExploreTabPath(tabId));
    },
    [activeTab, buildExploreTabPath, navigate, rememberExploreState, setActiveTab, setSearchInputValue, setSubmittedQuery]
  );

  const openSearchWithQuery = useCallback(
    (query) => {
      rememberExploreState();
      const effectiveValue = query ?? searchInputValue;
      const normalizedQuery = effectiveValue.trim();
      if (!normalizedQuery) {
        navigate("/explore");
        return;
      }

      navigate(buildSearchResultsPath(normalizedQuery));
    },
    [buildSearchResultsPath, navigate, rememberExploreState, searchInputValue]
  );

  const handleSearchSubmit = useCallback(
    (event) => {
      event?.preventDefault?.();
      openSearchWithQuery(searchInputValue);
    },
    [openSearchWithQuery, searchInputValue]
  );

  const handlePendingSearchQuery = useCallback(
    (pendingSearchQuery) => {
      if (pendingSearchQuery == null) {
        return;
      }

      rememberExploreState();
      const normalizedQuery = pendingSearchQuery.trim();
      if (normalizedQuery) {
        navigate(buildSearchResultsPath(normalizedQuery));
      } else {
        navigate("/explore");
      }
    },
    [buildSearchResultsPath, navigate, rememberExploreState]
  );

  return {
    handleSelectTab,
    openSearchWithQuery,
    handleSearchSubmit,
    handlePendingSearchQuery,
  };
}