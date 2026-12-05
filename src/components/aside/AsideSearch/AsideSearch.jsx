import {
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import UserHandle from "@/components/uiUtils/UserHandle";
import YouBadge from "@/components/uiUtils/YouBadge";

import styles from "./AsideSearch.module.css";
import { listSearchSuggestionUsers } from "@/features/search/repositories/search.repository";
import { SEARCH_SUGGESTION_QUICK_ACTIONS } from "@/features/search/config/searchSuggestionQuickActions";
import { getInitials } from "@/utils/text";
import { buildSearchSuggestionEntries } from "@/features/search/model/searchSuggestions";
import { SEARCH_INPUT_LIMITS } from "@/features/search/config/searchLimits";
import { useI18n } from "@/i18n/I18nContext";

/**
 * Reusable search field for aside panels.
 *
 * Mirrors the Explore search interaction without the filters button and keeps a
 * compact container suitable for the right rail.
 */
export default function AsideSearch({
  className = "",
  placeholder,
  ariaLabel,
  onSubmit,
}) {
  const { t } = useI18n();
  const resolvedPlaceholder = placeholder ?? t("aside.searchPlaceholder");
  const resolvedAriaLabel = ariaLabel ?? t("aside.searchAria");

  // Search state lives in this component so each interface keeps an independent
  // aside query while still sharing the suggestion builder.
  const [searchValue, setSearchValue] = useState("");

  // Focus controls the suggestion popover without forcing the parent aside to
  // own transient keyboard/navigation state.
  const [isFocused, setFocused] = useState(false);

  // Keyboard navigation always starts at the first suggestion after query
  // changes so the highlighted row cannot point at a stale result.
  const [highlightedIndex, setHighlightedIndex] = useState(0);

  // Blur is delayed so mouse clicks on suggestions can fire before the popover
  // closes from the input losing focus.
  const blurTimeoutRef = useRef(null);

  const [suggestionUsers, setSuggestionUsers] = useState([]);

  useEffect(() => {
    let isActive = true;

    listSearchSuggestionUsers().then((users) => {
      if (isActive) {
        setSuggestionUsers(users);
      }
    });

    return () => {
      isActive = false;
    };
  }, []);

  // Aside search intentionally reuses Explore suggestions to keep shortcut and
  // profile projections consistent across global and contextual search entrypoints.
  const suggestionEntries = useMemo(() => {
    return buildSearchSuggestionEntries({
      query: searchValue,
      actions: SEARCH_SUGGESTION_QUICK_ACTIONS,
      profiles: suggestionUsers,
      t,
      fallbackQueryLabel: t("aside.searchFallbackQuery"),
    });
  }, [searchValue, t,suggestionUsers]);

  useEffect(() => {
    setHighlightedIndex(0);
  }, [searchValue, t]);

  useEffect(() => {
    return () => {
      if (blurTimeoutRef.current) {
        clearTimeout(blurTimeoutRef.current);
        blurTimeoutRef.current = null;
      }
    };
  }, []);

  const submitQuery = (nextValue, metadata = {}) => {
    const resolvedValue = nextValue ?? searchValue;
    const normalizedQuery = resolvedValue.trim();
    setSearchValue(resolvedValue);
    onSubmit?.(normalizedQuery, {
      rawQuery: resolvedValue,
      ...metadata,
    });
  };

  const handleSubmit = (event) => {
    event?.preventDefault?.();
    submitQuery(searchValue, { source: "form" });
  };

  const handleFocus = () => {
    if (blurTimeoutRef.current) {
      clearTimeout(blurTimeoutRef.current);
      blurTimeoutRef.current = null;
    }
    setFocused(true);
  };

  const handleBlur = () => {
    blurTimeoutRef.current = setTimeout(() => {
      setFocused(false);
    }, 120);
  };

  const handleKeyDown = (event) => {
    if (suggestionEntries.length === 0) {
      return;
    }

    if (event.key === "ArrowDown") {
      event.preventDefault();
      setHighlightedIndex((current) =>
        current + 1 < suggestionEntries.length ? current + 1 : 0
      );
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setHighlightedIndex((current) =>
        current - 1 >= 0 ? current - 1 : suggestionEntries.length - 1
      );
    } else if (event.key === "Enter") {
      const highlightedSuggestion = suggestionEntries[highlightedIndex];
      if (highlightedSuggestion) {
        event.preventDefault();
        submitQuery(highlightedSuggestion.queryValue, {
          source: "suggestion",
          suggestion: highlightedSuggestion,
        });
        setFocused(false);
      }
    }
  };

  const handleSuggestionClick = (suggestion) => {
    submitQuery(suggestion.queryValue, {
      source: "suggestion",
      suggestion,
    });
    setFocused(false);
  };

  return (
    <form
      className={`${styles.searchForm} ${className}`.trim()}
      onSubmit={handleSubmit}
    >
      <label className={styles.searchField}>
        <i className="fa-solid fa-magnifying-glass" aria-hidden="true"></i>
        <input
          type="search"
          placeholder={resolvedPlaceholder}
          aria-label={resolvedAriaLabel}
          value={searchValue}
          maxLength={SEARCH_INPUT_LIMITS.maxLength}
          onChange={(event) => setSearchValue(event.target.value)}
          onFocus={handleFocus}
          onBlur={handleBlur}
          onKeyDown={handleKeyDown}
        />
      </label>

      {isFocused && suggestionEntries.length > 0 ? (
        <div className={styles.searchSuggestions} role="listbox">
          <ul>
            {suggestionEntries.map((suggestion, index) => {
              const isHighlighted = index === highlightedIndex;
              return (
                <li key={suggestion.id}>
                  <button
                    type="button"
                    role="option"
                    className={`${styles.suggestionItem} ${
                      isHighlighted ? styles.suggestionItemActive : ""
                    }`.trim()}
                    aria-selected={isHighlighted}
                    onMouseDown={(event) => event.preventDefault()}
                    onClick={() => handleSuggestionClick(suggestion)}
                  >
                    {suggestion.type === "profile" ? (
                      <span className={styles.suggestionAvatar}>
                        {getInitials(suggestion.name)}
                      </span>
                    ) : (
                      <i
                        className={`fa-solid ${suggestion.icon}`}
                        aria-hidden="true"
                      ></i>
                    )}
                    <span className={styles.suggestionContent}>
                      {suggestion.type === "profile" ? (
                        <>
                          <span className={styles.suggestionTitle}>
                            {suggestion.name}
                            <YouBadge handle={suggestion.handle} />
                          </span>
                          <UserHandle handle={suggestion.handle} className={styles.suggestionSubtitle} />
                          <span className={styles.suggestionMeta}>
                            {suggestion.role}
                          </span>
                        </>
                      ) : (
                        <>
                          <span className={styles.suggestionTitle}>
                            {suggestion.displayLabel}
                          </span>
                          <span className={styles.suggestionMeta}>
                            {t("aside.searchRelated")}
                          </span>
                        </>
                      )}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      ) : null}
    </form>
  );
}
