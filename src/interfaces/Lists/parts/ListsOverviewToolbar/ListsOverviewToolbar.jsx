import { LIMITS } from "../../../../shared/constants/constants";
import { useI18n } from "../../../../shared/contexts/I18nContext";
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
  const { t } = useI18n();
  return (
    <div className={styles.listsSearchRow}>
      <button type="button" className={styles.listsFilterButton} aria-label={t("lists.openFilters", {}, "Abrir filtros de listas")}>
        <i className="fa-solid fa-sliders" aria-hidden="true"></i>
      </button>
      <label className={styles.listsSearch}>
        <i className="fa-solid fa-magnifying-glass" aria-hidden="true"></i>
        <input
          type="search"
          placeholder={t("lists.searchSaved", {}, "Buscar listas guardadas")}
          aria-label={t("lists.searchSaved", {}, "Buscar listas guardadas")}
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
              aria-label={t("lists.cancelSelection", {}, "Cancelar selección")}
              onClick={onCancelBulkDelete}
            >
              <i className="fa-solid fa-xmark" aria-hidden="true"></i>
            </button>
            <button
              type="button"
              className={styles.listsActionButton}
              aria-label={t("lists.confirmSelection", {}, "Confirmar selección")}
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
              aria-label={t("lists.createNew", {}, "Crear nueva lista")}
              onClick={onOpenCreateList}
            >
              <i className="fa-solid fa-plus" aria-hidden="true"></i>
            </button>
            <button
              type="button"
              className={styles.listsActionButton}
              aria-label={t("lists.deleteLists", {}, "Eliminar listas")}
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
