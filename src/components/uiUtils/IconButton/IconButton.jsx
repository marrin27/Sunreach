import styles from "./IconButton.module.css";

/**
 * Reusable circular button that centralizes the style of close or back actions
 * with iconography. Allows adjusting size via CSS variables without duplicating
 * rules in each interface.
 */
export function IconButton({
  icon,
  label,
  title,
  className = "",
  children,
  type = "button",
  ...props
}) {
  const buttonClassName = [styles.iconButton, className].filter(Boolean).join(" ");
  const resolvedTitle = title ?? label ?? undefined;
  const ariaLabel = label ?? title ?? undefined;

  return (
    <button
      type={type}
      className={buttonClassName}
      aria-label={ariaLabel}
      title={resolvedTitle}
      {...props}
    >
      {children ?? (icon ? <i className={icon} aria-hidden="true"></i> : null)}
    </button>
  );
}

export default IconButton;
