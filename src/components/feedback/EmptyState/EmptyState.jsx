import styles from "./EmptyState.module.css";

/**
 * Shared empty-state surface that mirrors the established "icon circle +
 * centered title + muted description + pill CTA" grammar used across the
 * Following, Forums, Lists, Notifications and Search surfaces.
 *
 * The component is intentionally presentational: callers resolve i18n strings
 * upstream and hand fully-formed text in, so the same component can be dropped
 * into post lists, full-width panels, or three-column screens without pulling
 * a translation dependency.
 *
 * @param {Object} props
 * @param {string} [props.icon]        Font Awesome class for the icon (e.g. "fa-solid fa-user-group").
 * @param {string} [props.iconLabel]   aria-label for the icon wrapper when it is decorative.
 * @param {string} props.title         Heading rendered as <h2>.
 * @param {string} [props.description] Optional supporting copy rendered as <p>.
 * @param {string} [props.actionLabel] Optional CTA label; requires `onAction`.
 * @param {Function} [props.onAction]  Optional CTA handler; requires `actionLabel`.
 * @param {string} [props.className]   Extra class appended to the root element.
 * @returns {import("react").ReactElement}
 */
export default function EmptyState({
  icon,
  iconLabel,
  title,
  description,
  actionLabel,
  onAction,
  className = "",
}) {
  const hasCta = Boolean(actionLabel) && typeof onAction === "function";

  return (
    <div className={`${styles.root} ${className}`.trim()}>
      {icon ? (
        <span
          className={styles.icon}
          aria-hidden={iconLabel ? undefined : true}
          aria-label={iconLabel}
        >
          <i className={icon} aria-hidden="true"></i>
        </span>
      ) : null}
      <h2 className={styles.title}>{title}</h2>
      {description ? <p className={styles.description}>{description}</p> : null}
      {hasCta ? (
        <button type="button" className={styles.cta} onClick={onAction}>
          {actionLabel}
        </button>
      ) : null}
    </div>
  );
}
