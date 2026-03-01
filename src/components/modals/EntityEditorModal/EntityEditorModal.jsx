import { useState } from "react";
import IconButton from "../../uiUtils/IconButton";
import ConfirmationDialog from "../../uiUtils/ConfirmationDialog";
import modalStyles from "../../../shared/styles/ModalEditor.module.css";

// Este componente resuelve únicamente el shell (backdrop, marco, header, body y footer del modal).
// Los patterns de contenido del editor viven en `src/shared/styles/EntityEditorPatterns.module.css`.

export default function EntityEditorModal({
  isOpen,
  title,
  titleId,
  onRequestClose,
  onSave,
  saveLabel = "Guardar cambios",
  closeConfirmTitle,
  closeConfirmDescription,
  closeConfirmLabel = "Cerrar",
  closeCancelLabel = "Cancelar",
  children,
  isSaveDisabled = false,
}) {
  const [isCloseConfirmOpen, setIsCloseConfirmOpen] = useState(false);

  if (!isOpen) {
    return null;
  }

  const hasCloseConfirmation = Boolean(closeConfirmTitle && closeConfirmDescription);

  const handleRequestClose = () => {
    if (!hasCloseConfirmation) {
      onRequestClose?.();
      return;
    }
    setIsCloseConfirmOpen(true);
  };

  const handleConfirmClose = () => {
    setIsCloseConfirmOpen(false);
    onRequestClose?.();
  };

  return (
    <>
      <div className={modalStyles.modalBackdrop}>
        <div className={modalStyles.modalContent} role="dialog" aria-modal="true" aria-labelledby={titleId}>
          <header className={modalStyles.modalHeader}>
            <h2 id={titleId}>{title}</h2>
            <IconButton
              className={modalStyles.modalCloseButton}
              icon="fa-solid fa-xmark"
              label="Cerrar editor"
              onClick={handleRequestClose}
            />
          </header>

          <div className={modalStyles.modalBody}>{children}</div>

          <footer className={modalStyles.modalFooter}>
            <button type="button" className={modalStyles.modalSaveButton} onClick={onSave} disabled={isSaveDisabled} aria-disabled={isSaveDisabled}>
              {saveLabel}
            </button>
          </footer>
        </div>
      </div>

      {hasCloseConfirmation ? (
        <ConfirmationDialog
          isOpen={isCloseConfirmOpen}
          title={closeConfirmTitle}
          description={closeConfirmDescription}
          confirmLabel={closeConfirmLabel}
          cancelLabel={closeCancelLabel}
          onCancel={() => setIsCloseConfirmOpen(false)}
          onConfirm={handleConfirmClose}
        />
      ) : null}
    </>
  );
}
