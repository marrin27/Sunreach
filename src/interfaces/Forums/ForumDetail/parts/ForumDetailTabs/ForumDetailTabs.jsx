import { TabsNav } from "../../../../../components/menus/TabsNav";
import { useI18n } from "../../../../../contexts/I18nContext";
import styles from "./ForumDetailTabs.module.css";

/**
 * Hydrates and renders forum detail tabs.
 *
 * @param {Object} props - Tabs props.
 * @param {Array<Object>} props.tabs - Tab definitions with i18n keys.
 * @param {string} props.activeTab - Active tab id.
 * @param {Function} props.onTabChange - Tab change callback.
 * @returns {import("react").ReactElement} Forum detail tabs.
 */
export function ForumDetailTabs({ tabs, activeTab, onTabChange }) {
  const { t } = useI18n();
  const hydratedTabs = tabs.map((tab) => ({
    ...tab,
    label: t(tab.labelKey, {}, tab.fallbackLabel ?? tab.label ?? tab.id),
  }));
  return (
    <div className={styles.tabs}>
      <TabsNav
        ariaLabel={t("forums.sections", {}, "Secciones de foros")}
        variant="menu-panel"
        flushOnNarrow
        tabs={hydratedTabs}
        activeTab={activeTab}
        onTabChange={onTabChange}
      />
    </div>
  );
}
