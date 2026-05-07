import { TabsNav } from "../../../../../components/menus/TabsNav";
import { useI18n } from "../../../../../contexts/I18nContext";
import styles from "./SearchResultsHeader.module.css";

/**
 * Displays the submitted Explore search query and tab filters.
 *
 * This header owns only presentation; tab identity and submitted-query
 * hydration remain in the parent controller so route state stays centralized.
 *
 * @param {Object} props
 * @param {string} props.submittedQuery Query confirmed by the search form.
 * @param {Array<Object>} props.tabs Filter tab definitions.
 * @param {string} props.activeTab Currently selected result bucket.
 * @param {Function} props.onTabChange Callback fired when a result tab changes.
 * @returns {JSX.Element}
 */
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
