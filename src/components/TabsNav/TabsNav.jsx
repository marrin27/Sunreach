import styles from "./TabsNav.module.css";

/**
 * Conjunto reutilizable de pestañas con subrayado. Replica el estilo observado
 * en las interfaces de resultados y detalle para mantener consistencia visual
 * y accesible en toda la aplicación.
 */
export function TabsNav({
  tabs = [],
  activeTab,
  onTabChange,
  ariaLabel,
  className,
}) {
  const containerClassName = [styles.tabsNav, className]
    .filter(Boolean)
    .join(" ");

  return (
    <nav className={containerClassName} role="tablist" aria-label={ariaLabel}>
      {tabs.map((tab) => {
        const isActive = tab.id === activeTab;
        const tabClassName = `${styles.tabButton} ${
          isActive ? styles.tabButtonActive : ""
        }`.trim();

        return (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={isActive}
            aria-current={isActive ? "page" : undefined}
            className={tabClassName}
            onClick={() => {
              tab.onClick?.(tab.id);
              onTabChange?.(tab.id, tab);
            }}
          >
            {tab.label}
          </button>
        );
      })}
    </nav>
  );
}
