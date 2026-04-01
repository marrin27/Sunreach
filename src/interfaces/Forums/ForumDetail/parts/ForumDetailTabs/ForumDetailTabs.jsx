import { TabsNav } from "../../../../../components/menus/TabsNav";
import { useI18n } from "../../../../../shared/contexts/I18nContext";
import styles from "./ForumDetailTabs.module.css";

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
