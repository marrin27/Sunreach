import ListsOverviewItem from "../ListsOverviewItem/ListsOverviewItem";
import styles from "./ListsOverview.module.css";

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
