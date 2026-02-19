import styles from "./IconButton.module.css";

/**
 * Botón circular reutilizable que centraliza el estilo de las acciones de cierre
 * o regreso con iconografía. Permite ajustar su tamaño mediante variables CSS
 * sin duplicar reglas en cada interfaz.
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
