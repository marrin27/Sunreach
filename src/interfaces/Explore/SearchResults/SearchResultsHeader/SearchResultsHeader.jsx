import { TabsNav } from "../../../../components/menus/TabsNav";
import { useI18n } from "../../../../shared/contexts/I18nContext";
import styles from "./SearchResultsHeader.module.css";

export default function SearchResultsHeader({
  submittedQuery,
  tabs,
  activeTab,
  onTabChange,
}) {
  const { t } = useI18n();
  return (
    <header className={styles.resultsHeader}>
      <div className={styles.resultsHeadline}>
        <h1 className={styles.resultsTitle}>{t("search.results", {}, "Resultados")}</h1>
        <p className={styles.queryLabel}>
          {t("search.showingMatches", {}, "Mostrando coincidencias para")} <strong>{submittedQuery || t("aside.searchFallbackQuery", {}, "tu búsqueda")}</strong>
        </p>
      </div>

      <TabsNav
        ariaLabel={t("search.filterResults", {}, "Filtrar resultados")}
        className={styles.resultsNav}
        tabs={tabs}
        activeTab={activeTab}
        onTabChange={onTabChange}
      />
    </header>
  );
}
