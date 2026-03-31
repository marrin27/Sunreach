import {
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

import styles from "./AsideSearch.module.css";
import {
  SEARCH_SUGGESTION_PROFILES,
  SEARCH_SUGGESTION_QUICK_ACTIONS,
} from "../../../shared/repositories/searchRepository";
import { getInitials } from "../../../shared/utils/trends";
import { LIMITS } from "../../../shared/constants/constants";
import { useI18n } from "../../../shared/contexts/I18nContext";

/**
 * Buscador reutilizable pensado para los paneles laterales.
 * Replica exactamente la interacción de la vista de Explorar pero sin el botón
 * de filtros y con un contenedor compacto que encaja en el aside.
 */
export default function AsideSearch({
  className = "",
  placeholder,
  ariaLabel,
  onSubmit,
}) {
  const { t } = useI18n();
  const resolvedPlaceholder = placeholder ?? t("aside.searchPlaceholder", {}, "Buscar noticias");
  const resolvedAriaLabel = ariaLabel ?? t("aside.searchAria", {}, "Buscar noticias");
  // Valor controlado del campo de búsqueda. Se mantiene en el componente para
  // que cada interfaz conserve su estado de forma independiente.
  const [searchValue, setSearchValue] = useState("");
  // Bandera que determina si el campo está enfocado para mostrar u ocultar las
  // sugerencias contextuales.
  const [isFocused, setFocused] = useState(false);
  // Índice resaltado dentro del listado de sugerencias para soportar la
  // navegación mediante teclado.
  const [highlightedIndex, setHighlightedIndex] = useState(0);
  // Temporizador que retrasa el cierre del panel al perder el foco; evita que
  // se oculte antes de que la persona usuaria pueda hacer clic en una opción.
  const blurTimeoutRef = useRef(null);

  // Genera las sugerencias combinando los atajos dinámicos con los perfiles
  // destacados, exactamente igual que en la vista de Explorar.
  const suggestionEntries = useMemo(() => {
    const normalizedQuery = searchValue.trim();
    const fallbackLabel = normalizedQuery || t("aside.searchFallbackQuery", {}, "tu búsqueda");

    const actionEntries = SEARCH_SUGGESTION_QUICK_ACTIONS.map((action) => {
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

    const profileEntries = SEARCH_SUGGESTION_PROFILES.map((profile) => ({
      ...profile,
      type: "profile",
      queryValue: profile.handle,
    }));

    return [...actionEntries, ...profileEntries];
  }, [searchValue, t]);

  // Reinicia la sugerencia resaltada cada vez que cambia el texto para evitar
  // que quede anclada a una posición incoherente.
  useEffect(() => {
    setHighlightedIndex(0);
  }, [searchValue, t]);

  // Limpia el temporizador al desmontar el componente y evita fugas de memoria.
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
          maxLength={LIMITS.searchMaxLength}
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
