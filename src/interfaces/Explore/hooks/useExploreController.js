import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { useClientNavigate } from "@/application/navigation/clientNavigation";

import { SEARCH_INPUT_LIMITS } from "../../../features/search/config/searchLimits";
import useRememberState from "../../../hooks/useRememberState";
import { useScrollRestore } from "../../../hooks/useScrollRestore";
import useQueryHydration from "../../../hooks/useQueryHydration";
import usePersistOnUnmount from "../../../hooks/usePersistOnUnmount";
import {
  SEARCH_SUGGESTION_PROFILES as searchSuggestionProfiles,
  listSearchPeopleResults,
} from "../../../features/search/repositories/search.repository";
import { SEARCH_SUGGESTION_QUICK_ACTIONS as searchSuggestionQuickActions } from "../../../features/search/config/searchSuggestionQuickActions";
import { buildExploreTabPath, buildSearchResultsPath } from "@/application/navigation/viewPaths";
import { buildSearchSuggestionEntries } from "../../../features/search/model/searchSuggestions";
import { useI18n } from "@/i18n/I18nContext";

const COMMAND_TOKEN_REGEX = /(\\[^\s]+)/g;

function logExploreDebug() {}

/**
 * Splits search input into command and free-text segments.
 *
 * @param {string} [value=""] Raw search input.
 * @returns {Array<object>} Ordered search segments.
 */
const buildSearchSegments = (value = "") =>
  value
    .split(COMMAND_TOKEN_REGEX)
    .filter(Boolean)
    .map((segment) => ({
      text: segment,
      isCommand: segment.startsWith("\\"),
    }));

/**
 * Coordinates Explore tabs, search input, suggestions, and view-state memory.
 *
 * Explore owns both tab navigation and the search entry point, so this
 * controller keeps tab hydration scoped to the active section while preserving
 * scroll/search state before navigating to result routes.
 *
 * @param {object} params
 * @returns {object} Explore state, suggestion data, handlers, and persistence
 * helpers.
 */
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
  const { t } = useI18n();
  const navigate = useClientNavigate();
  const [activeTab, setActiveTab] = useState(initialActiveTab);
  const [isSearchActive, setSearchActive] = useState(false);
  const [searchInputValue, setSearchInputValue] = useState("");
  const [submittedQuery, setSubmittedQuery] = useState("");
  const [isSearchFocused, setSearchFocused] = useState(false);
  const [highlightedSuggestionIndex, setHighlightedSuggestionIndex] = useState(0);
  const [suggestionProfiles, setSuggestionProfiles] = useState(searchSuggestionProfiles);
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

  useEffect(() => {
    let isActive = true;

    async function loadSuggestionProfiles() {
      const peopleResults = await listSearchPeopleResults();
      if (isActive) {
        setSuggestionProfiles(peopleResults.slice(0, 4));
      }
    }

    loadSuggestionProfiles();

    return () => {
      isActive = false;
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
      profiles: suggestionProfiles,
      fallbackQueryLabel: t("aside.searchFallbackQuery", {}, "tu busqueda"),
    });
  }, [searchInputValue, suggestionProfiles, t]);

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
