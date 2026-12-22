import { useEffect, useId } from "react";
import { useI18n } from "@/i18n/I18nContext";

import IconButton from "@/components/buttons/IconButton";
import styles from "./ConfirmationDialog.module.css";

/**
 * ConfirmationDialog component.
 *
 * Renders a modal dialog for confirmations with title, description, and actions.
 *
 * @param {Object} props - Component props.
 * @param {boolean} props.isOpen - Whether the dialog is open.
 * @param {string} props.title - Dialog title.
 * @param {string} props.description - Dialog description.
 * @param {string} [props.confirmLabel=""] - Label for confirm button.
 * @param {string} [props.cancelLabel=""] - Label for cancel button.
 * @param {string} [props.closeLabel=""] - Label for close button.
 * @param {Function} props.onConfirm - Callback for confirm.
 * @param {Function} props.onCancel - Callback for cancel.
 * @param {Function} props.onClose - Callback for close.
 * @returns {import("react").ReactElement|null} The dialog or null.
 */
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

  useEffect(() => {
    if (!isOpen) return undefined;
    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        closeHandler?.(event);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, closeHandler]);

  const resolvedConfirmLabel = confirmLabel || t("buttons.confirm", {}, "Confirm");
  const resolvedCancelLabel = cancelLabel || t("buttons.cancel", {}, "Cancel");
  const resolvedCloseLabel = closeLabel || t("buttons.close", {}, "Close");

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
