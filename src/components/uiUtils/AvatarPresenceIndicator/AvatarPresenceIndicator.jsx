import styles from "./AvatarPresenceIndicator.module.css";

export function VisuallyHidden({ children }) {
  return <span className={styles.visuallyHidden}>{children}</span>;
}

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
