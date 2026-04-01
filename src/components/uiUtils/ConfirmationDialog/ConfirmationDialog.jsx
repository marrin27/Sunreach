import { useId } from "react";
import { useI18n } from "../../../shared/contexts/I18nContext";

import IconButton from "../IconButton";
import styles from "./ConfirmationDialog.module.css";

export default function ConfirmationDialog({
  isOpen,
  title,
  description,
  confirmLabel = "",
  cancelLabel = "",
  closeLabel = "",
  onConfirm,
  onCancel,
  onClose,
}) {
  const { t } = useI18n();
  const titleId = useId();
  const descriptionId = useId();
  const hasDescription = Boolean(description);
  const closeHandler = onClose ?? onCancel;
  const resolvedConfirmLabel = confirmLabel || t("buttons.confirm", {}, "Confirmar");
  const resolvedCancelLabel = cancelLabel || t("buttons.cancel", {}, "Cancelar");
  const resolvedCloseLabel = closeLabel || t("buttons.close", {}, "Cerrar");

  if (!isOpen) {
    return null;
  }

  const stopPropagation = (event) => {
    event.stopPropagation();
  };

  const handleCloseClick = (event) => {
    event.stopPropagation();
    closeHandler?.(event);
  };

  return (
    <div
      className={styles.confirmOverlay}
      role="presentation"
      onClick={stopPropagation}
      onMouseDown={stopPropagation}
    >
      <div
        className={styles.confirmModal}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={hasDescription ? descriptionId : undefined}
        onClick={stopPropagation}
        onMouseDown={stopPropagation}
      >
        <header className={styles.confirmHeader}>
          <h2 id={titleId} className={styles.confirmTitle}>
            {title}
          </h2>
          {closeHandler ? (
            <IconButton
              className={styles.confirmCloseButton}
              icon="fa-solid fa-xmark"
              label={resolvedCloseLabel}
              onClick={handleCloseClick}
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
              {resolvedCancelLabel}
            </button>
          ) : null}
          {onConfirm ? (
            <button
              type="button"
              className={styles.confirmPrimaryButton}
              onClick={onConfirm}
            >
              {resolvedConfirmLabel}
            </button>
          ) : null}
        </div>
      </div>
    </div>
  );
}
