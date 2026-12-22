import { useI18n } from "@/i18n/I18nContext";
import ListsOverviewToolbar from "../ListsOverviewToolbar/ListsOverviewToolbar";
import ListsOverview from "../ListsOverview/ListsOverview";
import styles from "../../Lists.module.css";

/**
 * Exported frontend helper for ListsOverviewSurface.
 * @returns {*} Module-specific result.
 */
export default function ListsOverviewSurface({
  listSearchValue,
  setListSearchValue,
  isBulkDeleteMode,
  selectedListIds,
  openMenuListId,
  lists,
  isLoading = false,
  onCancelBulkDelete,
  onConfirmBulkDelete,
  onOpenCreateList,
  onStartBulkDelete,
  onOpenList,
  onToggleListSelection,
  onToggleMenu,
  onAddPost,
  onEdit,
  onDelete,
  onRemoveSaved,
}) {
  const { t } = useI18n();
  const searchQuery = listSearchValue.trim();

  return (
    <section className={styles.listsMain} aria-label={t("lists.savedListsMainSectionLabel", {}, "Saved lists")}>
      <div className={styles.listsColumn}>
        <div className={styles.listsScrollArea}>
          <ListsOverviewToolbar
            listSearchValue={listSearchValue}
            onChangeSearch={setListSearchValue}
            isBulkDeleteMode={isBulkDeleteMode}
            selectedCount={selectedListIds.size}
            onCancelBulkDelete={onCancelBulkDelete}
            onConfirmBulkDelete={onConfirmBulkDelete}
            onOpenCreateList={onOpenCreateList}
            onStartBulkDelete={onStartBulkDelete}
          />
          <ListsOverview
            lists={lists}
            isLoading={isLoading}
            isBulkDeleteMode={isBulkDeleteMode}
            selectedListIds={selectedListIds}
            openMenuListId={openMenuListId}
            onOpenList={onOpenList}
            onToggleListSelection={onToggleListSelection}
            onToggleMenu={onToggleMenu}
            onAddPost={onAddPost}
            onEdit={onEdit}
            onDelete={onDelete}
            onRemoveSaved={onRemoveSaved}
            emptyMessage={
              searchQuery
                ? t(
                    "lists.emptySearch",
                    { query: searchQuery },
                    `No lists found for "${searchQuery}".`
                  )
                : t("lists.emptyOverview", {}, "You haven't created any lists yet.")
            }
            emptyActionLabel={searchQuery ? undefined : t("lists.createFirst", {}, "Create a list")}
            onEmptyAction={searchQuery ? undefined : onOpenCreateList}
          />
        </div>
      </div>
    </section>
  );
}
