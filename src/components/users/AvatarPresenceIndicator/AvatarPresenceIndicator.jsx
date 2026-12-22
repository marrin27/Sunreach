import styles from "./AvatarPresenceIndicator.module.css";

/**
 * Exported frontend helper for VisuallyHidden.
 * @returns {*} Module-specific result.
 */
export function VisuallyHidden({ children }) {
  return <span className={styles.visuallyHidden}>{children}</span>;
}

/**
 * Exported frontend helper for AvatarPresenceIndicator.
 * @returns {*} Module-specific result.
 */
export default function AvatarPresenceIndicator({
  children,
  className = "",
  style,
  hasIndicator = false,
  indicatorLabel = "",
}) {
  return (
    <span className={`${styles.wrapper} ${className}`.trim()} style={style}>
      {children}
      {hasIndicator ? (
        <>
          <span className={styles.indicator} aria-hidden="true"></span>
          {indicatorLabel ? <VisuallyHidden>{indicatorLabel}</VisuallyHidden> : null}
        </>
      ) : null}
    </span>
  );
}
