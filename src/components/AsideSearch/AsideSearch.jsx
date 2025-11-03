import { useState } from "react";
import styles from "./AsideSearch.module.css";
import { SearchWithSuggestions } from "../SearchWithSuggestions";
import {
  searchSuggestionProfiles,
  searchSuggestionQuickActions,
} from "../../shared/data/searchSuggestions";

/**
 * Barra de búsqueda compacta pensada para las columnas laterales. Reutiliza el
 * mismo buscador con sugerencias de Explorar, pero sin el botón de filtros y
 * ajustado al ancho del aside.
 */
export function AsideSearch({
  placeholder = "Buscar en tus fuentes",
  ariaLabel = "Buscar en tus fuentes",
  initialValue = "",
  onSubmit,
  className = "",
}) {
  const [value, setValue] = useState(initialValue);

  const handleSubmit = (query) => {
    const normalized = (query ?? value ?? "").trim();
    setValue(normalized);
    onSubmit?.(normalized);
  };

  return (
    <SearchWithSuggestions
      className={`${styles.asideSearch} ${className}`.trim()}
      variant="compact"
      value={value}
      onValueChange={setValue}
      onSubmit={handleSubmit}
      quickActions={searchSuggestionQuickActions}
      profileSuggestions={searchSuggestionProfiles}
      placeholder={placeholder}
      ariaLabel={ariaLabel}
      showFilterButton={false}
    />
  );
}

export default AsideSearch;
