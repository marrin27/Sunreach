import { TabsNav } from "../../../../../components/menus/TabsNav";
import styles from "./ForumDetailTabs.module.css";

export function ForumDetailTabs({ tabs, activeTab, onTabChange }) {
  return (
    <div className={styles.tabs}>
      <TabsNav
        ariaLabel="Secciones del foro"
        variant="menu-panel"
        flushOnNarrow
        tabs={tabs}
        activeTab={activeTab}
        onTabChange={onTabChange}
      />
    </div>
  );
}
