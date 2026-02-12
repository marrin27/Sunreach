import styles from "./EntityHeaderActions.module.css";

export default function EntityHeaderActions({
  notificationsEnabled = false,
  onToggleNotifications,
  notificationsAriaLabel,
  onOpenMenu,
  menuAriaLabel,
  primaryLabel,
  onPrimaryAction,
  primaryAriaLabel,
  primaryActive = false,
}) {
  return (
    <div className={styles.actions}>
      <button
        type="button"
        className={styles.iconButton}
        aria-label={menuAriaLabel}
        title="Más opciones"
        onClick={onOpenMenu}
      >
        <i className="fa-solid fa-ellipsis" aria-hidden="true"></i>
      </button>

      <button
        type="button"
        className={styles.iconButton}
        aria-label={notificationsAriaLabel}
        title="Notificar nuevas publicaciones"
        onClick={onToggleNotifications}
        data-active={notificationsEnabled ? "true" : "false"}
      >
        <i
          className={`fa-solid ${notificationsEnabled ? "fa-bell" : "fa-bell-slash"}`}
          aria-hidden="true"
        ></i>
      </button>

      <button
        type="button"
        className={styles.primaryButton}
        onClick={onPrimaryAction}
        data-active={primaryActive ? "true" : "false"}
        aria-label={primaryAriaLabel}
      >
        <span>{primaryLabel}</span>
      </button>
    </div>
  );
}
