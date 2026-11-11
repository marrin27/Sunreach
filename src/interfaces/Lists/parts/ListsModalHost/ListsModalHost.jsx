import ConfirmationDialog from "@/components/uiUtils/ConfirmationDialog";
import ListEditorModal from "@/components/modals/ListEditorModal/ListEditorModal";
import { useI18n } from "@/i18n/I18nContext";

/**
 * Hosts all Lists modals and confirmation dialogs.
 *
 * Keeping modal composition here prevents the page render branch from mixing
 * overview/detail surfaces with destructive confirmation copy.
 *
 * @param {Object} props - Modal state and handlers.
 * @returns {import("react").ReactElement} Lists modal host.
 */
export default function ListsModalHost({
  isListEditorOpen,
  editingList,
  editValues,
  setEditValues,
  onCloseAllModals,
  onSaveList,
  isDeleteConfirmOpen,
  deleteConfirmList,
  cancelDeleteConfirm,
  confirmDelete,
  isRemoveSavedConfirmOpen,
  removeSavedConfirmList,
  cancelRemoveSavedConfirm,
  confirmRemoveSaved,
  isBulkDeleteConfirmOpen,
  closeBulkDeleteConfirm,
  confirmBulkDelete,
}) {
  const { t } = useI18n();
  return (
    <>
      <ListEditorModal
        isOpen={isListEditorOpen}
        title={editingList ? t("lists.editList", {}, "Edit list") : t("lists.newList", {}, "New list")}
        confirmLabel={editingList ? t("lists.saveChanges", {}, "Save changes") : t("lists.createList", {}, "Create list")}
        values={editValues}
        onChange={setEditValues}
        onCancel={onCloseAllModals}
        onConfirm={onSaveList}
      />

      <ConfirmationDialog
        isOpen={isDeleteConfirmOpen}
        title={t("lists.deleteListTitle", { name: deleteConfirmList?.name ?? "" }, `Delete list "${deleteConfirmList?.name ?? ""}"`)}
        description={t("lists.deleteListDescription", {}, "This action cannot be undone. Do you want to delete the list?")}
        confirmLabel={t("buttons.delete", {}, "Delete")}
        cancelLabel={t("buttons.cancel", {}, "Cancel")}
        onCancel={cancelDeleteConfirm}
        onConfirm={confirmDelete}
      />

      <ConfirmationDialog
        isOpen={isRemoveSavedConfirmOpen}
        title={t("lists.removeListTitle", { name: removeSavedConfirmList?.name ?? "" }, `Remove list "${removeSavedConfirmList?.name ?? ""}"`)}
        description={t("lists.removeListDescription", {}, "This list will no longer appear in your saved collection. Are you sure you want to continue?")}
        confirmLabel={t("buttons.remove", {}, "Remove")}
        cancelLabel={t("buttons.cancel", {}, "Cancel")}
        onCancel={cancelRemoveSavedConfirm}
        onConfirm={confirmRemoveSaved}
      />

      <ConfirmationDialog
        isOpen={isBulkDeleteConfirmOpen}
        title={t("lists.deleteSelectedTitle", {}, "Remove selected lists")}
        description={t("lists.removeSelectedDescription", {}, "Your lists will be permanently deleted. Lists created by others will only be removed from your saved collection.")}
        confirmLabel={t("buttons.remove", {}, "Remove")}
        cancelLabel={t("buttons.cancel", {}, "Cancel")}
        onCancel={closeBulkDeleteConfirm}
        onConfirm={confirmBulkDelete}
      />
    </>
  );
}
