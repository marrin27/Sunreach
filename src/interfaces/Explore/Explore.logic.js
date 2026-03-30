// DEPRECATED: Controller moved to logic/useExploreController.js
// This file is kept for backwards compatibility during transition.
// Use logic/useExploreController.js directly.

export { default as useExploreController } from "./logic/useExploreController";
  });

  usePersistOnUnmount({
    didRememberRef,
    persist: rememberExploreState,
  });

  const searchSegments = useMemo(
    () => buildSearchSegments(searchInputValue),
    [searchInputValue]
  );
  const hasCommandTokens = searchSegments.some((segment) => segment.isCommand);

  const suggestionEntries = useMemo(() => {
    const normalizedQuery = searchInputValue.trim();
    const fallbackLabel = normalizedQuery || "tu búsqueda";

    const actionEntries = searchSuggestionQuickActions.map((action) => ({
      ...action,
      type: "action",
      displayLabel: action.labelTemplate.replace(/\{query\}/g, fallbackLabel),
      queryValue: action.queryTemplate.replace(/\{query\}/g, normalizedQuery),
    }));

    const profileEntries = searchSuggestionProfiles.map((profile) => ({
      ...profile,
      type: "profile",
      queryValue: profile.handle,
    }));

    return [...actionEntries, ...profileEntries];
  }, [searchInputValue]);

  useEffect(() => {
    setHighlightedSuggestionIndex(0);
  }, [searchInputValue]);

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
    [navigate, rememberExploreState, searchInputValue]
  );

  const handleSearchSubmit = useCallback(
    (event) => {
      event?.preventDefault?.();
      openSearchWithQuery(searchInputValue);
    },
    [openSearchWithQuery, searchInputValue]
  );

  useEffect(() => {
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
    onPendingSearchHandled?.();
  }, [navigate, onPendingSearchHandled, pendingSearchQuery, rememberExploreState]);

  useEffect(() => {
    if (pendingSearchInput == null) {
      return;
    }

    setSearchActive(false);
    setSearchInputValue(pendingSearchInput);
    setSubmittedQuery("");
    onPendingSearchInputHandled?.();
  }, [pendingSearchInput, onPendingSearchInputHandled]);

  const handleSearchFocus = useCallback(() => {
    if (blurTimeoutRef.current) {
      clearTimeout(blurTimeoutRef.current);
      blurTimeoutRef.current = null;
    }
    setSearchFocused(true);
  }, []);

  const handleSearchBlur = useCallback(() => {
    blurTimeoutRef.current = setTimeout(() => {
      setSearchFocused(false);
    }, 120);
  }, []);

  const handleSearchKeyDown = useCallback(
    (event) => {
      if (suggestionEntries.length === 0) {
        return;
      }

      if (event.key === "ArrowDown") {
        event.preventDefault();
        setHighlightedSuggestionIndex((current) =>
          current + 1 < suggestionEntries.length ? current + 1 : 0
        );
      } else if (event.key === "ArrowUp") {
        event.preventDefault();
        setHighlightedSuggestionIndex((current) =>
          current - 1 >= 0 ? current - 1 : suggestionEntries.length - 1
        );
      } else if (event.key === "Enter") {
        event.preventDefault();
        const highlighted = suggestionEntries[highlightedSuggestionIndex];
        openSearchWithQuery(highlighted?.queryValue ?? searchInputValue);
      }
    },
    [highlightedSuggestionIndex, openSearchWithQuery, searchInputValue, suggestionEntries]
  );

  const handleSuggestionClick = useCallback(
    (suggestion) => {
      openSearchWithQuery(suggestion.queryValue ?? searchInputValue);
    },
    [openSearchWithQuery, searchInputValue]
  );

  const handleSelectTab = useCallback(
    (tabId) => {
      setActiveTab(tabId);
      rememberExploreState({ activeTab: tabId });
      const targetPath = buildExploreTabPath(tabId);
      logExploreDebug("handleTabRouteChange:navigate", { tabId, targetPath });
      navigate(targetPath);
    },
    [navigate, rememberExploreState]
  );

  const handleCloseSearch = useCallback(() => {
    setSearchActive(false);
    setSearchInputValue("");
    setSubmittedQuery("");
    setSearchFocused(false);
    onExitExploreSearch?.();
  }, [onExitExploreSearch]);

  return {
    activeTab,
    isSearchActive,
    searchInputValue,
    submittedQuery,
    isSearchFocused,
    highlightedSuggestionIndex,
    suggestionEntries,
    searchSegments,
    hasCommandTokens,
    limitSearchMaxLength: LIMITS.searchMaxLength,
    initialSearchState,
    onRememberSearchState,
    setSearchInputValue,
    handleSearchSubmit,
    openSearchWithQuery,
    handleSearchFocus,
    handleSearchBlur,
    handleSearchKeyDown,
    handleSuggestionClick,
    handleSelectTab,
    handleCloseSearch,
    rememberExploreState,
    didRememberRef,
  };
}
