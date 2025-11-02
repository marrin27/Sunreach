import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

import styles from "./SearchSuggestionsForm.module.css";
import { getInitials } from "../../shared/utils/trends";

/**
 * Formulario de búsqueda inspirado en la vista de Explorar.
 * Gestiona el estado del foco, las sugerencias contextuales y
 * la navegación por teclado para reutilizarlo tanto en el feed
 * principal como en los paneles laterales.
 */
export function SearchSuggestionsForm({
  value = "",
  onValueChange,
  onSubmit,
  onSelectSuggestion,
  suggestionActions = [],
  suggestionProfiles = [],
  placeholder = "Buscar noticias",
  ariaLabel = "Buscar noticias",
  className = "",
  variant = "default",
  leadingSlot = null,
  showMoreLabel = "Mostrar más",
}) {
  // Controla si el campo posee foco para decidir cuándo mostrar el
  // menú contextual con sugerencias rápidas.
  const [isFocused, setIsFocused] = useState(false);
  // Índice resaltado en la lista de sugerencias para permitir navegación con teclado.
  const [highlightedIndex, setHighlightedIndex] = useState(0);
  // Temporizador para retrasar el cierre del panel al perder el foco.
  const blurTimeoutRef = useRef(null);

  // Construye la lista combinada de sugerencias tomando las acciones rápidas
  // y los perfiles destacados, interpolando el término introducido.
  const suggestionEntries = useMemo(() => {
    const normalizedQuery = value.trim();
    const fallbackLabel = normalizedQuery || "tu búsqueda";

    const actionEntries = suggestionActions.map((action) => {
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

    const profileEntries = suggestionProfiles.map((profile) => ({
      ...profile,
      type: "profile",
      queryValue: profile.handle,
    }));

    return [...actionEntries, ...profileEntries];
  }, [suggestionActions, suggestionProfiles, value]);

  // Restablece la sugerencia seleccionada cada vez que el texto cambia.
  useEffect(() => {
    setHighlightedIndex(0);
  }, [value, suggestionEntries.length]);

  // Limpia el temporizador si el componente se desmonta.
  useEffect(() => {
    return () => {
      if (blurTimeoutRef.current) {
        clearTimeout(blurTimeoutRef.current);
        blurTimeoutRef.current = null;
      }
    };
  }, []);

  const closeSuggestions = useCallback(() => {
    setIsFocused(false);
    if (blurTimeoutRef.current) {
      clearTimeout(blurTimeoutRef.current);
      blurTimeoutRef.current = null;
    }
  }, []);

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

  const handleSubmit = (event) => {
    event?.preventDefault?.();
    closeSuggestions();
    const normalized = value.trim();
    if (typeof onSubmit === "function") {
      onSubmit(normalized);
    }
  };

  const triggerSuggestionSelection = useCallback(
    (suggestion) => {
      const queryValue = suggestion?.queryValue ?? value;
      onValueChange?.(queryValue);
      closeSuggestions();

      if (typeof onSelectSuggestion === "function") {
        onSelectSuggestion(queryValue, suggestion);
        return;
      }

      if (typeof onSubmit === "function") {
        onSubmit(queryValue);
      }
    },
    [closeSuggestions, onSelectSuggestion, onSubmit, onValueChange, value]
  );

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
      const highlighted = suggestionEntries[highlightedIndex];
      if (highlighted) {
        event.preventDefault();
        triggerSuggestionSelection(highlighted);
      }
    }
  };

  return (
    <form
      className={`${styles.searchForm} ${
        styles[variant] ?? ""
      } ${className}`.trim()}
      role="search"
      onSubmit={handleSubmit}
    >
      {leadingSlot}
      <label className={styles.searchField}>
        <i className="fa-solid fa-magnifying-glass" aria-hidden="true"></i>
        <input
          type="search"
          value={value}
          onChange={(event) => onValueChange?.(event.target.value)}
          placeholder={placeholder}
          aria-label={ariaLabel}
          onFocus={handleFocus}
          onBlur={handleBlur}
          onKeyDown={handleKeyDown}
        />
      </label>

      {isFocused && suggestionEntries.length > 0 ? (
        <div className={styles.suggestions} role="listbox">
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
                    onClick={() => triggerSuggestionSelection(suggestion)}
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
          <button type="button" className={styles.showMore}>
            {showMoreLabel}
          </button>
        </div>
      ) : null}
    </form>
  );
}

export default SearchSuggestionsForm;
