import styles from "./TabsNav.module.css";
import { useI18n } from "../../../shared/contexts/I18nContext";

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
  variant = "default",
  flushOnNarrow = false,
}) {
  const { t } = useI18n();
  const isMenuLine = variant === "menu-line";
  const isMenuPanel = variant === "menu-panel";
  const isMenuVariant = isMenuLine || isMenuPanel;

  const containerClassName = [
    isMenuVariant ? styles.tabsMenuBase : styles.tabsNav,
    isMenuLine ? styles.tabsMenuLine : null,
    isMenuPanel ? styles.tabsMenuPanel : null,
    flushOnNarrow ? styles.tabsMenuFlush : null,
    className,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <nav className={containerClassName} role="tablist" aria-label={ariaLabel}>
      {tabs.map((tab) => {
        const isActive = tab.id === activeTab;
        const baseButtonClass = isMenuVariant ? styles.tabMenuButtonBase : styles.tabButton;
        const variantButtonClass = isMenuLine ? styles.tabMenuButtonLine : null;
        const activeButtonClass = isMenuVariant ? styles.tabMenuButtonActive : styles.tabButtonActive;
        const tabClassName = [baseButtonClass, variantButtonClass, isActive ? activeButtonClass : null]
          .filter(Boolean)
          .join(" ");

        return (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={isActive}
            aria-current={isActive ? "page" : undefined}
            aria-controls={tab.ariaControls}
            className={tabClassName}
            onClick={() => {
              tab.onClick?.(tab.id);
              onTabChange?.(tab.id, tab);
            }}
          >
            {t(`tabs.${tab.id}`, {}, tab.label)}
          </button>
        );
      })}
    </nav>
  );
}
