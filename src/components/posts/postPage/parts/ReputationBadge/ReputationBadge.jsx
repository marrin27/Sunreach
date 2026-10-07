import styles from "./ReputationBadge.module.css";

/**
 * Displays a reputation/integrity badge for a news or opinion item.
 *
 * Generic over severity rather than a domain-specific status enum, so the
 * news reputation pipeline and the opinion integrity flag can share one
 * visual component without coupling to each other's vocabulary.
 *
 * @param {Object} props
 * @param {string} [props.severity] One of REPUTATION_SEVERITY (positive/neutral/warning/danger/info).
 * @param {string} [props.status] Optional domain-specific status id (e.g. "developing")
 *   rendered as a `data-status` attribute so a status can target a color independently
 *   of the generic `severity="info"` rule.
 * @param {string} [props.label] Localized label to display.
 * @param {string} [props.icon] Optional Font Awesome icon class.
 * @param {number} [props.score] Optional reputation score (0-120). When present
 * together with `onScoreClick`, the badge becomes a `<button>` that opens a
 * detail dialog instead of a static `<span>`.
 * @param {Function} [props.onScoreClick] Click handler used only when `score` is
 * a finite number. Drives the interactive (button) variant.
 * @returns {JSX.Element|null}
 */
export default function ReputationBadge({ severity, status, label, icon, score, onScoreClick }) {
  if (!label) return null;

  const isInteractive =
    typeof score === "number" && Number.isFinite(score) && typeof onScoreClick === "function";

  const statusAttr = status || undefined;

  const content = (
    <>
      {icon ? <i className={`${icon} ${styles.statusIcon}`.trim()} aria-hidden="true"></i> : null}
      <span>{label}</span>
    </>
  );

  if (isInteractive) {
    return (
      <button
        type="button"
        className={styles.statusLabel}
        data-severity={severity ?? "neutral"}
        data-status={statusAttr}
        aria-haspopup="dialog"
        onClick={onScoreClick}
      >
        {content}
      </button>
    );
  }

  return (
    <span className={styles.statusLabel} data-severity={severity ?? "neutral"} data-status={statusAttr}>
      {content}
    </span>
  );
}