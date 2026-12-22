import ListsOverviewItem from "../ListsOverviewItem/ListsOverviewItem";
import EmptyState from "@/components/feedback/EmptyState";
import styles from "./ListsOverview.module.css";
import { useI18n } from "@/i18n/I18nContext";

/**
 * Renders the list overview collection.
 *
 * @param {Object} props - Overview props.
 * @param {Array<Object>} props.lists - Filtered list previews.
 * @param {boolean} [props.isLoading=false] - Shows a loading status instead of the empty state while lists load.
 * @param {boolean} props.isBulkDeleteMode - Whether bulk delete selection is active.
 * @param {Set<string>} props.selectedListIds - Selected list ids.
 * @param {string|null} props.openMenuListId - List id with an open context menu.
 * @returns {import("react").ReactElement} Lists overview grid.
 */
export default function ListsOverview({
  lists,
  isLoading = false,
  isBulkDeleteMode,
  selectedListIds,
  openMenuListId,
  onOpenList,
  onToggleListSelection,
  onToggleMenu,
  onAddPost,
  onEdit,
  onDelete,
  onRemoveSaved,
  emptyMessage,
  emptyActionLabel,
  onEmptyAction,
}) {
  const { t } = useI18n();

  if (isLoading && !lists.length) {
    return <p role="status">{t("messages.loadingContent", {}, "Loading content...")}</p>;
  }

  if (!lists.length) {
    return (
      <EmptyState
        icon="fa-solid fa-folder-open"
        iconLabel={t("lists.emptyIconAria", {}, "Lists")}
        title={emptyMessage ?? t("lists.emptyGeneric", {}, "No lists to show.")}
        description={t("lists.emptyDescription", {}, "Create or save lists to organize your news and keep track of topics you care about.")}
        actionLabel={emptyActionLabel}
        onAction={onEmptyAction}
      />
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
            onAddPost={onAddPost}
            onEdit={onEdit}
            onDelete={onDelete}
            onRemoveSaved={onRemoveSaved}
          />
        ))}
      </div>
    </div>
  );
}
