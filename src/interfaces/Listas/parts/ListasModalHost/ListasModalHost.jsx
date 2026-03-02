import ConfirmationDialog from "../../../../components/uiUtils/ConfirmationDialog";
import ListEditorModal from "../../../../components/modals/ListEditorModal";

export default function ListasModalHost({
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
  return (
    <>
      <ListEditorModal
        isOpen={isListEditorOpen}
        title={editingList ? "Editar lista" : "Nueva lista"}
        confirmLabel={editingList ? "Guardar cambios" : "Crear lista"}
        values={editValues}
        onChange={setEditValues}
        onCancel={onCloseAllModals}
        onConfirm={onSaveList}
      />

      <ConfirmationDialog
        isOpen={isDeleteConfirmOpen}
        title={`Eliminar lista "${deleteConfirmList?.name ?? ""}"`}
        description="Esta acción no se puede deshacer. ¿Quieres eliminar la lista?"
        confirmLabel="Eliminar"
        cancelLabel="Cancelar"
        onCancel={cancelDeleteConfirm}
        onConfirm={confirmDelete}
      />

      <ConfirmationDialog
        isOpen={isRemoveSavedConfirmOpen}
        title={`Quitar lista "${removeSavedConfirmList?.name ?? ""}"`}
        description="Esta lista dejará de aparecer en tu colección guardada. ¿Seguro que quieres continuar?"
        confirmLabel="Quitar"
        cancelLabel="Cancelar"
        onCancel={cancelRemoveSavedConfirm}
        onConfirm={confirmRemoveSaved}
      />

      <ConfirmationDialog
        isOpen={isBulkDeleteConfirmOpen}
        title="Eliminar listas seleccionadas"
        description="¿Quieres continuar?"
        confirmLabel="Eliminar"
        cancelLabel="Cancelar"
        onCancel={closeBulkDeleteConfirm}
        onConfirm={confirmBulkDelete}
      />
    </>
  );
}
