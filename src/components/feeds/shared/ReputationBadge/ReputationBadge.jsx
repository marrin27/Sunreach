import styles from "./ReputationBadge.module.css";

/**
 * Displays a reputation/integrity badge for a news or opinion item.
 *
 * Generic over severity rather than a domain-specific status enum, so the
 * news reputation pipeline and the opinion integrity flag can share one
 * visual component without coupling to each other's vocabulary.
 *
 * @param {Object} props
 * @param {string} [props.severity] One of REPUTATION_SEVERITY (positive/neutral/warning/danger).
 * @param {string} [props.label] Localized label to display.
 * @param {string} [props.icon] Optional Font Awesome icon class.
 * @returns {JSX.Element|null}
 */
export default function ReputationBadge({ severity, label, icon }) {
  if (!label) return null;

  return (
    <span className={styles.statusLabel} data-severity={severity ?? "neutral"}>
      {icon ? <i className={`${icon} ${styles.statusIcon}`.trim()} aria-hidden="true"></i> : null}
      <span>{label}</span>
    </span>
  );
}