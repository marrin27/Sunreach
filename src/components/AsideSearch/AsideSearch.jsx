import { useCallback, useState } from "react";
import styles from "./AsideSearch.module.css";
import { SearchSuggestionsForm } from "../SearchSuggestionsForm";
import {
  searchSuggestionProfiles,
  searchSuggestionQuickActions,
} from "../../interfaces/Explore/SearchSuggestions.data";

/**
 * Barra de búsqueda compacta pensada para las columnas laterales de las vistas.
 * Reutiliza el formulario avanzado de Explorar para mantener atajos y perfiles
 * sugeridos, ajustando el espaciado para el panel derecho.
 */
export function AsideSearch({
  placeholder = "Buscar en tus fuentes",
  ariaLabel = "Buscar en tus fuentes",
  initialValue = "",
  onSubmit,
  className = "",
}) {
  const [value, setValue] = useState(initialValue);

  // Normaliza el término recibido y delega en la navegación hacia Explorar.
  const dispatchQuery = useCallback(
    (rawQuery) => {
      const normalized = (rawQuery ?? value).trim();
      setValue(normalized);

      if (typeof onSubmit === "function") {
        onSubmit(normalized);
      }
    },
    [onSubmit, value]
  );

  return (
    <SearchSuggestionsForm
      className={`${styles.asideSearch} ${className}`.trim()}
      value={value}
      onValueChange={setValue}
      onSubmit={dispatchQuery}
      onSelectSuggestion={(query) => dispatchQuery(query)}
      suggestionActions={searchSuggestionQuickActions}
      suggestionProfiles={searchSuggestionProfiles}
      placeholder={placeholder}
      ariaLabel={ariaLabel}
      variant="compact"
    />
  );
}

export default AsideSearch;
