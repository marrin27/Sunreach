import { TabsNav } from "../../../../../components/menus/TabsNav";

export function ForumDetailTabs({ tabs, activeTab, onTabChange }) {
  return (
    <TabsNav
      ariaLabel="Secciones del foro"
      variant="menu-panel"
      flushOnNarrow
      tabs={tabs}
      activeTab={activeTab}
      onTabChange={onTabChange}
    />
  );
}
