import { SEARCH_INPUT_LIMITS } from "../../../../components/uiUtils/searchLimits";
import { useI18n } from "../../../../contexts/I18nContext";
import styles from "./ListsOverviewToolbar.module.css";

/**
 * Search and bulk-action toolbar for the Lists overview.
 *
 * @param {Object} props - Toolbar props.
 * @param {string} props.listSearchValue - Controlled search value.
 * @param {Function} props.onChangeSearch - Search change handler.
 * @param {boolean} props.isBulkDeleteMode - Whether bulk delete mode is active.
 * @param {number} props.selectedCount - Number of selected lists.
 * @returns {import("react").ReactElement} Lists overview toolbar.
 */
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
      <button type="button" className={styles.listsFilterButton} aria-label={t("lists.openFilters")}>
        <i className="fa-solid fa-sliders" aria-hidden="true"></i>
      </button>
      <label className={styles.listsSearch}>
        <i className="fa-solid fa-magnifying-glass" aria-hidden="true"></i>
        <input
          type="search"
          placeholder={t("lists.searchSaved")}
          aria-label={t("lists.searchSaved")}
          value={listSearchValue}
          maxLength={SEARCH_INPUT_LIMITS.maxLength}
          onChange={(event) => onChangeSearch(event.target.value)}
        />
      </label>
      <div className={styles.listsSearchActions}>
        {isBulkDeleteMode ? (
          <>
            <button
              type="button"
              className={styles.listsActionButton}
              aria-label={t("lists.cancelSelection")}
              onClick={onCancelBulkDelete}
            >
              <i className="fa-solid fa-xmark" aria-hidden="true"></i>
            </button>
            <button
              type="button"
              className={styles.listsActionButton}
              aria-label={t("lists.confirmSelection")}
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
              aria-label={t("lists.createNew")}
              onClick={onOpenCreateList}
            >
              <i className="fa-solid fa-plus" aria-hidden="true"></i>
            </button>
            <button
              type="button"
              className={styles.listsActionButton}
              aria-label={t("lists.deleteLists")}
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
