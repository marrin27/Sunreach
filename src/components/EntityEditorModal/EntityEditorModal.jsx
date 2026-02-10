import IconButton from "../IconButton";
import modalStyles from "../../shared/styles/ModalEditor.module.css";

export default function EntityEditorModal({
  isOpen,
  title,
  titleId,
  onRequestClose,
  onSave,
  saveLabel = "Guardar cambios",
  children,
}) {
  if (!isOpen) {
    return null;
  }

  return (
    <div className={modalStyles.modalBackdrop}>
      <div className={modalStyles.modalContent} role="dialog" aria-modal="true" aria-labelledby={titleId}>
        <header className={modalStyles.modalHeader}>
          <h2 id={titleId}>{title}</h2>
          <IconButton
            className={modalStyles.modalCloseButton}
            icon="fa-solid fa-xmark"
            label="Cerrar editor"
            onClick={onRequestClose}
          />
        </header>

        <div className={modalStyles.modalBody}>{children}</div>

        <footer className={modalStyles.modalFooter}>
          <button type="button" className={modalStyles.modalSaveButton} onClick={onSave}>
            {saveLabel}
          </button>
        </footer>
      </div>
    </div>
  );
}
