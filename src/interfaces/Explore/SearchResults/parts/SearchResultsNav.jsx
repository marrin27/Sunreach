import { TabsNav } from "../../../../components/menus/TabsNav";
import styles from "./SearchResultsNav.module.css";

export default function SearchResultsNav({ tabs, activeTab, onTabChange }) {
  return (
    <TabsNav
      ariaLabel="Filtrar resultados"
      className={styles.resultsNav}
      tabs={tabs}
      activeTab={activeTab}
      onTabChange={onTabChange}
    />
  );
}
