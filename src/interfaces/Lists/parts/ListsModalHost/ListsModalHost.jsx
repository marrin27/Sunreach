import ConfirmationDialog from "../../../../components/uiUtils/ConfirmationDialog";
import ListEditorModal from "../../../../components/modals/ListEditorModal/ListEditorModal";
import { useI18n } from "../../../../contexts/I18nContext";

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
        title={editingList ? t("lists.editList", {}, "Editar lista") : t("lists.newList", {}, "Nueva lista")}
        confirmLabel={editingList ? t("lists.saveChanges", {}, "Guardar cambios") : t("lists.createList", {}, "Crear lista")}
        values={editValues}
        onChange={setEditValues}
        onCancel={onCloseAllModals}
        onConfirm={onSaveList}
      />

      <ConfirmationDialog
        isOpen={isDeleteConfirmOpen}
        title={t("lists.deleteListTitle", { name: deleteConfirmList?.name ?? "" }, `Eliminar lista "${deleteConfirmList?.name ?? ""}"`)}
        description={t("lists.deleteListDescription", {}, "Esta acción no se puede deshacer. ¿Quieres eliminar la lista?")}
        confirmLabel={t("buttons.delete", {}, "Eliminar")}
        cancelLabel={t("buttons.cancel", {}, "Cancelar")}
        onCancel={cancelDeleteConfirm}
        onConfirm={confirmDelete}
      />

      <ConfirmationDialog
        isOpen={isRemoveSavedConfirmOpen}
        title={t("lists.removeListTitle", { name: removeSavedConfirmList?.name ?? "" }, `Quitar lista "${removeSavedConfirmList?.name ?? ""}"`)}
        description={t("lists.removeListDescription", {}, "Esta lista dejará de aparecer en tu colección guardada. ¿Seguro que quieres continuar?")}
        confirmLabel={t("buttons.remove", {}, "Quitar")}
        cancelLabel={t("buttons.cancel", {}, "Cancelar")}
        onCancel={cancelRemoveSavedConfirm}
        onConfirm={confirmRemoveSaved}
      />

      <ConfirmationDialog
        isOpen={isBulkDeleteConfirmOpen}
        title={t("lists.deleteSelectedTitle", {}, "Eliminar listas seleccionadas")}
        description={t("modals.areYouSure", {}, "¿Quieres continuar?")}
        confirmLabel={t("buttons.delete", {}, "Eliminar")}
        cancelLabel={t("buttons.cancel", {}, "Cancelar")}
        onCancel={closeBulkDeleteConfirm}
        onConfirm={confirmBulkDelete}
      />
    </>
  );
}
