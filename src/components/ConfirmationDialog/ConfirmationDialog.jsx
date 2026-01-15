import { useId } from "react";

import IconButton from "../IconButton";
import styles from "./ConfirmationDialog.module.css";

export default function ConfirmationDialog({
  isOpen,
  title,
  description,
  confirmLabel = "Confirmar",
  cancelLabel = "Cancelar",
  closeLabel = "Cerrar",
  onConfirm,
  onCancel,
  onClose,
}) {
  const titleId = useId();
  const descriptionId = useId();
  const hasDescription = Boolean(description);
  const closeHandler = onClose ?? onCancel;

  if (!isOpen) {
    return null;
  }

  return (
    <div className={styles.confirmOverlay} role="presentation">
      <div
        className={styles.confirmModal}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={hasDescription ? descriptionId : undefined}
      >
        <header className={styles.confirmHeader}>
          <h2 id={titleId} className={styles.confirmTitle}>
            {title}
          </h2>
          {closeHandler ? (
            <IconButton
              className={styles.confirmCloseButton}
              icon="fa-solid fa-xmark"
              label={closeLabel}
              onClick={closeHandler}
            />
          ) : null}
        </header>
        {hasDescription ? (
          <p id={descriptionId} className={styles.confirmMessage}>
            {description}
          </p>
        ) : null}
        <div className={styles.confirmActions}>
          {onCancel ? (
            <button
              type="button"
              className={styles.confirmSecondaryButton}
              onClick={onCancel}
            >
              {cancelLabel}
            </button>
          ) : null}
          {onConfirm ? (
            <button
              type="button"
              className={styles.confirmPrimaryButton}
              onClick={onConfirm}
            >
              {confirmLabel}
            </button>
          ) : null}
        </div>
      </div>
    </div>
  );
}
