import ListsOverviewItem from "../ListsOverviewItem/ListsOverviewItem";
import styles from "./ListsOverview.module.css";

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
}) {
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
