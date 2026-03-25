import { LIMITS } from "../../../../shared/constants/constants";
import styles from "./ListsOverviewToolbar.module.css";

export default function ListsOverviewToolbar({
  listSearchValue,
  onChangeSearch,
  isBulkDeleteMode,
  selectedCount,
  onCancelBulkDelete,
  onConfirmBulkDelete,
  onOpenCreateList,
  onStartBulkDelete,
}) {
  return (
    <div className={styles.listsSearchRow}>
      <button type="button" className={styles.listsFilterButton} aria-label="Abrir filtros de listas">
        <i className="fa-solid fa-sliders" aria-hidden="true"></i>
      </button>
      <label className={styles.listsSearch}>
        <i className="fa-solid fa-magnifying-glass" aria-hidden="true"></i>
        <input
          type="search"
          placeholder="Buscar listas guardadas"
          aria-label="Buscar listas guardadas"
          value={listSearchValue}
          maxLength={LIMITS.searchMaxLength}
          onChange={(event) => onChangeSearch(event.target.value)}
        />
      </label>
      <div className={styles.listsSearchActions}>
        {isBulkDeleteMode ? (
          <>
            <button
              type="button"
              className={styles.listsActionButton}
              aria-label="Cancelar selección"
              onClick={onCancelBulkDelete}
            >
              <i className="fa-solid fa-xmark" aria-hidden="true"></i>
            </button>
            <button
              type="button"
              className={styles.listsActionButton}
              aria-label="Confirmar selección"
              onClick={onConfirmBulkDelete}
              disabled={selectedCount === 0}
            >
              <i className="fa-solid fa-check" aria-hidden="true"></i>
            </button>
          </>
        ) : (
          <>
            <button
              type="button"
              className={styles.listsActionButton}
              aria-label="Crear nueva lista"
              onClick={onOpenCreateList}
            >
              <i className="fa-solid fa-plus" aria-hidden="true"></i>
            </button>
            <button
              type="button"
              className={styles.listsActionButton}
              aria-label="Eliminar listas"
              onClick={onStartBulkDelete}
            >
              <i className="fa-solid fa-trash" aria-hidden="true"></i>
            </button>
          </>
        )}
      </div>
    </div>
  );
}
