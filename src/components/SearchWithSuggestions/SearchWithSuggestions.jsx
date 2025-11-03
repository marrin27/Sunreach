import { useEffect, useMemo, useRef, useState } from "react";
import styles from "./SearchWithSuggestions.module.css";
import { getInitials } from "../../shared/utils/trends";

/**
 * Campo de búsqueda con sugerencias enriquecidas. Replica la experiencia de la
 * vista de Explorar (iconos, navegación por teclado y selección con clic) para
 * que otros paneles como el aside puedan reutilizar la misma interacción.
 */
export function SearchWithSuggestions({
  value = "",
  onValueChange,
  onSubmit,
  quickActions = [],
  profileSuggestions = [],
  placeholder = "Buscar",
  ariaLabel = "Buscar",
  showFilterButton = true,
  onFilterClick,
  filterButtonAriaLabel = "Abrir filtros",
  className = "",
  variant = "default",
}) {
  const [isFocused, setIsFocused] = useState(false);
  const [highlightedIndex, setHighlightedIndex] = useState(0);
  const blurTimeoutRef = useRef(null);

  // Construye la lista combinada de acciones rápidas y perfiles sugeridos.
  const suggestionEntries = useMemo(() => {
    const normalizedQuery = (value ?? "").trim();
    const fallbackLabel = normalizedQuery || "tu búsqueda";

    const actionEntries = quickActions.map((action) => {
      const displayLabel = action.labelTemplate.replace(
        /\{query\}/g,
        fallbackLabel
      );
      const queryValue = action.queryTemplate.replace(
        /\{query\}/g,
        normalizedQuery
      );

      return {
        ...action,
        type: "action",
        displayLabel,
        queryValue,
      };
    });

    const profileEntries = profileSuggestions.map((profile) => ({
      ...profile,
      type: "profile",
      queryValue: profile.handle,
    }));

    return [...actionEntries, ...profileEntries];
  }, [quickActions, profileSuggestions, value]);

  // Reinicia la sugerencia resaltada cuando el término cambia para evitar saltos.
  useEffect(() => {
    setHighlightedIndex(0);
  }, [value]);

  // Limpia el temporizador si el componente se desmonta.
  useEffect(() => {
    return () => {
      if (blurTimeoutRef.current) {
        clearTimeout(blurTimeoutRef.current);
        blurTimeoutRef.current = null;
      }
    };
  }, []);

  const handleValueChange = (event) => {
    onValueChange?.(event.target.value);
  };

  const emitSubmit = (query) => {
    const normalized = (query ?? value ?? "").trim();
    onSubmit?.(normalized);
  };

  const handleSubmit = (event) => {
    event?.preventDefault?.();
    emitSubmit(value);
  };

  const handleFocus = () => {
    if (blurTimeoutRef.current) {
      clearTimeout(blurTimeoutRef.current);
      blurTimeoutRef.current = null;
    }
    setIsFocused(true);
  };

  const handleBlur = () => {
    blurTimeoutRef.current = setTimeout(() => {
      setIsFocused(false);
    }, 120);
  };

  const handleKeyDown = (event) => {
    if (suggestionEntries.length === 0) {
      if (event.key === "Enter") {
        event.preventDefault();
        emitSubmit(value);
      }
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
      event.preventDefault();
      const highlighted = suggestionEntries[highlightedIndex];
      const queryValue = highlighted?.queryValue ?? value;
      onValueChange?.(queryValue);
      emitSubmit(queryValue);
    }
  };

  const handleSuggestionClick = (suggestion) => {
    const queryValue = suggestion.queryValue ?? value;
    onValueChange?.(queryValue);
    emitSubmit(queryValue);
  };

  const shouldShowSuggestions = isFocused && suggestionEntries.length > 0;

  const rootClassNames = [
    styles.searchForm,
    variant === "compact" ? styles.searchFormCompact : "",
    className,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <form
      className={rootClassNames}
      role="search"
      onSubmit={handleSubmit}
    >
      {showFilterButton ? (
        <button
          type="button"
          className={styles.filterButton}
          aria-label={filterButtonAriaLabel}
          onClick={onFilterClick}
        >
          <i className="fa-solid fa-sliders" aria-hidden="true"></i>
        </button>
      ) : null}
      <label className={styles.searchField}>
        <span className={styles.icon} aria-hidden="true">
          <i className="fa-solid fa-magnifying-glass"></i>
        </span>
        <span className={styles.visuallyHidden}>{ariaLabel}</span>
        <input
          type="search"
          value={value}
          onChange={handleValueChange}
          placeholder={placeholder}
          aria-label={ariaLabel}
          onFocus={handleFocus}
          onBlur={handleBlur}
          onKeyDown={handleKeyDown}
        />
      </label>
      {shouldShowSuggestions ? (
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
                      <span className={styles.suggestionAvatar} aria-hidden="true">
                        {suggestion.avatarUrl ? (
                          <img src={suggestion.avatarUrl} alt="" />
                        ) : (
                          getInitials(suggestion.name)
                        )}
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
                          </span>
                          <span className={styles.suggestionSubtitle}>
                            {suggestion.handle}
                          </span>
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
                            Explora resultados relacionados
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

export default SearchWithSuggestions;
