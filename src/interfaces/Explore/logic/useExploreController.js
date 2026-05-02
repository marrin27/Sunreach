import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { useClientNavigate } from "../../../app/next/navigation/clientRouter";

import { SEARCH_INPUT_LIMITS } from "../../../components/uiUtils/searchLimits";
import useRememberState from "../../../hooks/useRememberState";
import { useScrollRestore } from "../../../hooks/useScrollRestore";
import useQueryHydration from "../../../hooks/useQueryHydration";
import usePersistOnUnmount from "../../../hooks/usePersistOnUnmount";
import {
  SEARCH_SUGGESTION_PROFILES as searchSuggestionProfiles,
} from "../../../features/search/repositories/searchRepository";
import { SEARCH_SUGGESTION_QUICK_ACTIONS as searchSuggestionQuickActions } from "../../../components/uiUtils/searchSuggestionQuickActions";
import { buildExploreTabPath, buildSearchResultsPath } from "../../../app/next/routing/helpers/viewRouteHelpers";
import { buildSearchSuggestionEntries } from "../../../components/uiUtils/searchSuggestions";

const COMMAND_TOKEN_REGEX = /(\\[^\s]+)/g;

function logExploreDebug() {}

const buildSearchSegments = (value = "") =>
  value
    .split(COMMAND_TOKEN_REGEX)
    .filter(Boolean)
    .map((segment) => ({
      text: segment,
      isCommand: segment.startsWith("\\"),
    }));

export default function useExploreController({
  activeSection,
  initialActiveTab,
  initialScrollTop,
  initialSearchState,
  onRememberState,
  onRememberSearchState,
  pendingSearchQuery,
  pendingSearchInput,
  onPendingSearchHandled,
  onPendingSearchInputHandled,
  onExitExploreSearch,
  scrollContainerRef,
}) {
  const navigate = useClientNavigate();
  const [activeTab, setActiveTab] = useState(initialActiveTab);
  const [isSearchActive, setSearchActive] = useState(false);
  const [searchInputValue, setSearchInputValue] = useState("");
  const [submittedQuery, setSubmittedQuery] = useState("");
  const [isSearchFocused, setSearchFocused] = useState(false);
  const [highlightedSuggestionIndex, setHighlightedSuggestionIndex] = useState(0);
  const blurTimeoutRef = useRef(null);
  const latestStateRef = useRef({
    activeTab: initialActiveTab,
    scrollTop: initialScrollTop,
  });

  const { rememberState: rememberExploreHook, didRememberRef } = useScrollRestore({
    scrollContainerRef,
    initialScrollTop,
    isDetailOpen: isSearchActive,
  });

  const { hydrateOncePerEntity } = useQueryHydration({
    entityId: activeSection || "explore",
    restoredQuery: initialActiveTab,
  });

  useEffect(() => {
    logExploreDebug("hydrateTab:effect", { initialActiveTab, entityId: activeSection || "explore" });
    hydrateOncePerEntity(() => {
      setActiveTab(initialActiveTab);
      latestStateRef.current.activeTab = initialActiveTab;
      logExploreDebug("hydrateTab:applied", { appliedTab: initialActiveTab });
    });
  }, [activeSection, hydrateOncePerEntity, initialActiveTab]);

  useEffect(() => {
    latestStateRef.current.activeTab = activeTab;
  }, [activeTab]);

  useEffect(() => {
    return () => {
      if (blurTimeoutRef.current) {
        clearTimeout(blurTimeoutRef.current);
        blurTimeoutRef.current = null;
      }
    };
  }, []);

  const { remember: rememberExploreState } = useRememberState({
    rememberState: rememberExploreHook,
    didRememberRef,
    onRememberState,
    getBasePayload: () => ({
      activeTab,
    }),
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
    return buildSearchSuggestionEntries({
      query: searchInputValue,
      actions: searchSuggestionQuickActions,
      profiles: searchSuggestionProfiles,
      fallbackQueryLabel: "tu búsqueda",
    });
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
    limitSearchMaxLength: SEARCH_INPUT_LIMITS.maxLength,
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
