import { useState } from "react";
import styles from "./AsideSearch.module.css";

/**
 * Barra de búsqueda compacta pensada para las columnas laterales de las vistas.
 * Replica el estilo del buscador de Explorar pero ajusta el ancho y elimina el
 * botón de filtros para integrarse en los paneles secundarios.
 */
export function AsideSearch({
  placeholder = "Buscar en tus fuentes",
  ariaLabel = "Buscar en tus fuentes",
  initialValue = "",
  onSubmit,
  className = "",
}) {
  const [value, setValue] = useState(initialValue);

  const handleSubmit = (event) => {
    event.preventDefault();
    const normalized = value.trim();
    setValue(normalized);
    if (typeof onSubmit === "function") {
      onSubmit(normalized);
    }
  };

  return (
    <form
      className={`${styles.asideSearch} ${className}`.trim()}
      role="search"
      onSubmit={handleSubmit}
    >
      <label className={styles.searchField}>
        <span className={styles.icon} aria-hidden="true">
          <i className="fa-solid fa-magnifying-glass"></i>
        </span>
        <span className={styles.visuallyHidden}>{ariaLabel}</span>
        <input
          type="search"
          value={value}
          onChange={(event) => setValue(event.target.value)}
          placeholder={placeholder}
          aria-label={ariaLabel}
        />
      </label>
    </form>
  );
}

export default AsideSearch;
