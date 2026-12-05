import { useMemo } from "react";
import UserHandle from "@/components/uiUtils/UserHandle";
import YouBadge from "@/components/uiUtils/YouBadge";

import IconButton from "../../uiUtils/IconButton";
import { getInitials } from "@/utils/text";
import localStyles from "./ExploreSearchBar.module.css";
import { buildSearchSegments, hasCommandSegments } from "./ExploreSearchBar.helpers";
import { useI18n } from "@/i18n/I18nContext";

/**
 * ExploreSearchBar component.
 *
 * Renders a search bar with suggestions for explore functionality.
 *
 * @param {Object} props - Component props.
 * @param {string} [props.mode="explore"] - Search mode.
 * @param {string} props.value - Input value.
 * @param {Function} props.onValueChange - Callback for value change.
 * @param {Function} props.onSubmit - Callback for submit.
 * @param {Function} props.onKeyDown - Callback for key down.
 * @param {Function} props.onFocus - Callback for focus.
 * @param {Function} props.onBlur - Callback for blur.
 * @param {Function} props.onClose - Callback for close.
 * @param {boolean} [props.isFocused=false] - Whether focused.
 * @param {Array} [props.suggestions=[]] - Search suggestions.
 * @param {number} [props.highlightedSuggestionIndex=-1] - Highlighted suggestion index.
 * @returns {import("react").ReactElement} The search bar.
 */
export default function ExploreSearchBar({
  mode = "explore",
  value,
  onValueChange,
  onSubmit,
  onKeyDown,
  onFocus,
  onBlur,
  onClose,
  isFocused = false,
  suggestions = [],
  highlightedSuggestionIndex = -1,
  onSuggestionClick,
  maxLength,
  classNames,
  filterAriaLabel,
}) {
  const { t } = useI18n();
  const searchSegments = useMemo(() => buildSearchSegments(value), [value]);
  const hasCommandTokens = hasCommandSegments(searchSegments);
  const shouldShowSuggestions =
    mode === "explore" && isFocused && suggestions.length > 0;

  const searchRowClassName = [classNames.searchRow];
  if (mode === "search-results") {
    searchRowClassName.push(localStyles.searchRowSearchResults);
    if (classNames.searchRowSearchResults) {
      searchRowClassName.push(classNames.searchRowSearchResults);
    }
  }

  return (
    <form className={searchRowClassName.join(" ")} onSubmit={onSubmit}>
      {mode === "search-results" && onClose ? (
        <IconButton
          className={classNames.backButton}
          icon="fa-solid fa-arrow-left"
          label={t("aria.backButton", {}, "Back to previous view")}
          onClick={onClose}
        />
      ) : null}

      <button
        type="button"
        className={classNames.filterButton}
        aria-label={filterAriaLabel}
      >
        <i className="fa-solid fa-sliders" aria-hidden="true"></i>
      </button>

      <label className={classNames.search}>
        <i className="fa-solid fa-magnifying-glass" aria-hidden="true"></i>
        <div className={classNames.searchField}>
          {hasCommandTokens ? (
            <span className={classNames.searchValueOverlay} aria-hidden="true">
              {searchSegments.map((segment, index) => (
                <span
                  key={`${segment.text}-${index}`}
                  className={
                    segment.isCommand ? classNames.searchCommandToken : undefined
                  }
                >
                  {segment.text}
                </span>
              ))}
            </span>
          ) : null}

          <input
            type="search"
            name="search"
            id="explore-search-input"
            placeholder={t("ui.search.placeholderNews", {}, "Search news")}
            aria-label={t("ui.search.labelNews", {}, "Search news")}
            value={value}
            maxLength={maxLength}
            onChange={(event) => onValueChange?.(event.target.value)}
            onFocus={onFocus}
            onBlur={onBlur}
            onKeyDown={onKeyDown}
            className={`${classNames.searchInput} ${
              hasCommandTokens ? classNames.searchInputCommandMode : ""
            }`.trim()}
          />
        </div>
      </label>

      {shouldShowSuggestions ? (
        <div className={classNames.searchSuggestions} role="listbox">
          <ul>
            {suggestions.map((suggestion, index) => {
              const isHighlighted = index === highlightedSuggestionIndex;
              return (
                <li key={suggestion.id}>
                  <button
                    type="button"
                    role="option"
                    className={`${classNames.suggestionItem} ${
                      isHighlighted ? classNames.suggestionItemActive : ""
                    }`.trim()}
                    aria-selected={isHighlighted}
                    onMouseDown={(event) => event.preventDefault()}
                    onClick={() => onSuggestionClick?.(suggestion)}
                  >
                    {suggestion.type === "profile" ? (
                      <span className={classNames.suggestionAvatar}>
                        {getInitials(suggestion.name)}
                      </span>
                    ) : (
                      <i
                        className={`fa-solid ${suggestion.icon}`}
                        aria-hidden="true"
                      ></i>
                    )}
                    <span className={classNames.suggestionContent}>
                      {suggestion.type === "profile" ? (
                        <>
                          <span className={classNames.suggestionTitle}>
                            {suggestion.name}
                            <YouBadge handle={suggestion.handle} />
                          </span>
                          <UserHandle handle={suggestion.handle} className={classNames.suggestionSubtitle} />
                          <span className={classNames.suggestionMeta}>
                            {suggestion.role}
                          </span>
                        </>
                      ) : (
                        <>
                          <span className={classNames.suggestionTitle}>
                            {suggestion.displayLabel}
                          </span>
                          <span className={classNames.suggestionMeta}>
                            {t("aside.searchRelated", {}, "Explora resultados relacionados")}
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
