import { TabsNav } from "../../../../components/menus/TabsNav";
import styles from "./SearchResultsHeader.module.css";

export default function SearchResultsHeader({
  submittedQuery,
  tabs,
  activeTab,
  onTabChange,
}) {
  return (
    <header className={styles.resultsHeader}>
      <div className={styles.resultsHeadline}>
        <h1 className={styles.resultsTitle}>Resultados</h1>
        <p className={styles.queryLabel}>
          Mostrando coincidencias para <strong>{submittedQuery || "tu búsqueda"}</strong>
        </p>
      </div>

      <TabsNav
        ariaLabel="Filtrar resultados"
        className={styles.resultsNav}
        tabs={tabs}
        activeTab={activeTab}
        onTabChange={onTabChange}
      />
    </header>
  );
}
