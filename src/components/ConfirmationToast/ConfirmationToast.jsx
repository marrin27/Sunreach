import styles from "./ConfirmationToast.module.css";

export default function ConfirmationToast({
  message,
  actionLabel,
  onAction,
  duration,
}) {
  if (!message) {
    return null;
  }

  const hasAction = Boolean(actionLabel?.trim());
  const toastStyle = duration
    ? { "--display-duration": `${duration}ms` }
    : undefined;

  return (
    <article
      className={styles.toast}
      role="status"
      aria-live="polite"
      style={toastStyle}
    >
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
    </article>
  );
}
