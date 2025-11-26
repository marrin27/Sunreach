import styles from "./ConfirmationToast.module.css";

export default function ConfirmationToast({
  message,
  actionLabel,
  onAction,
  onClose,
}) {
  if (!message) {
    return null;
  }

  const hasAction = Boolean(actionLabel?.trim());

  return (
    <article className={styles.toast} role="status" aria-live="polite">
      <div className={styles.accent} aria-hidden="true"></div>
      <p className={styles.message}>{message}</p>

      {hasAction ? (
        <button
          type="button"
          className={styles.actionButton}
          onClick={onAction}
          aria-label={actionLabel}
        >
          {actionLabel}
        </button>
      ) : null}

      <button
        type="button"
        className={styles.dismissButton}
        aria-label="Cerrar aviso"
        onClick={onClose}
      >
        <i className="fa-solid fa-xmark" aria-hidden="true"></i>
      </button>
    </article>
  );
}
