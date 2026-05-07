import styles from "./NewsStatusLabel.module.css";

/**
 * Displays the computed reputation/status label for a news item.
 *
 * @param {Object} props
 * @param {string} [props.status] Machine-readable status key.
 * @param {string} [props.label] Localized label to display.
 * @param {string} [props.icon] Optional Font Awesome icon class.
 * @returns {JSX.Element|null}
 */
export default function NewsStatusLabel({ status, label, icon }) {
  if (!label) return null;

  return (
    <span className={styles.statusLabel} data-status={status ?? "no-verificada"}>
      {icon ? <i className={`${icon} ${styles.statusIcon}`.trim()} aria-hidden="true"></i> : null}
      <span>{label}</span>
    </span>
  );
}
