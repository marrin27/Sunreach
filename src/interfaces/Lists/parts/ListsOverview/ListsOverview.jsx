import ListsOverviewItem from "../ListsOverviewItem/ListsOverviewItem";
import styles from "./ListsOverview.module.css";
import { useI18n } from "@/i18n/I18nContext";

/**
 * Renders the list overview collection.
 *
 * @param {Object} props - Overview props.
 * @param {Array<Object>} props.lists - Filtered list previews.
 * @param {boolean} props.isBulkDeleteMode - Whether bulk delete selection is active.
 * @param {Set<string>} props.selectedListIds - Selected list ids.
 * @param {string|null} props.openMenuListId - List id with an open context menu.
 * @returns {import("react").ReactElement} Lists overview grid.
 */
export default function ListsOverview({
  lists,
  isBulkDeleteMode,
  selectedListIds,
  openMenuListId,
  onOpenList,
  onToggleListSelection,
  onToggleMenu,
  onAddNews,
  onEdit,
  onDelete,
  onRemoveSaved,
  emptyMessage,
  emptyActionLabel,
  onEmptyAction,
}) {
  const { t } = useI18n();

  if (!lists.length) {
    return (
      <div className={styles.emptyState}>
        <span className={styles.emptyIcon} aria-hidden="true">
          <i className="fa-solid fa-folder-open"></i>
        </span>
        <p className={styles.emptyText}>
          {emptyMessage ?? t("lists.emptyGeneric", {}, "No lists to show.")}
        </p>
        {emptyActionLabel && onEmptyAction ? (
          <button type="button" className={styles.emptyCta} onClick={onEmptyAction}>
            <i className="fa-solid fa-plus" aria-hidden="true"></i>
            {emptyActionLabel}
          </button>
        ) : null}
      </div>
    );
  }

  return (
    <div className={styles.listsOverview}>
      <div className={styles.listsGrid}>
        {lists.map((list) => (
          <ListsOverviewItem
            key={list.id}
            list={list}
            isBulkDeleteMode={isBulkDeleteMode}
            isSelected={selectedListIds.has(list.id)}
            isMenuOpen={openMenuListId === list.id}
            onOpenList={onOpenList}
            onToggleSelection={onToggleListSelection}
            onToggleMenu={onToggleMenu}
            onAddNews={onAddNews}
            onEdit={onEdit}
            onDelete={onDelete}
            onRemoveSaved={onRemoveSaved}
          />
        ))}
      </div>
    </div>
  );
}
