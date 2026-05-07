import {
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

import styles from "./AddNewsToList.module.css";
import { ADD_NEWS_SEARCH_DATASET, ADD_NEWS_TO_LIST_LIMITS, ADD_NEWS_TO_LIST_TABS, buildUserDefaultDataset } from "./feature-data";
import { SEARCH_INPUT_LIMITS } from "../../../components/uiUtils/searchLimits";
import { TabsNav } from "../../../components/menus/TabsNav";
import IconButton from "../../../components/uiUtils/IconButton";
import { FEED_ITEM_TYPE, FeedItemList } from "../../../components/feeds";
import { useAddNewsToListContext } from "../contexts/AddNewsToListContext";
import { useI18n } from "../../../contexts/I18nContext";
import { getListDisplayName } from "../../../features/lists/model/listFormatting";

/**
 * Renders the add-news flow inside the Lists interface.
 *
 * Uses its own inner scroll container so search results can scroll without
 * interfering with the main three-column layout scroll owner.
 */
export default function AddNewsToListView({
  targetList,
}) {
  const { t } = useI18n();
  const {
    onBack,
    feedBehaviorContract,
    onEditNews,
  } = useAddNewsToListContext();
  const [searchValue, setSearchValue] = useState("");
  const [submittedQuery, setSubmittedQuery] = useState("");
  const [activeTab, setActiveTab] = useState("top");

  const resultsScrollRef = useRef(null);

  const defaultDataset = useMemo(() => buildUserDefaultDataset(), []);
  const localizedTabs = useMemo(
    () =>
      ADD_NEWS_TO_LIST_TABS.map((tab) => ({
        ...tab,
        label: t(tab.labelKey, {}, tab.fallbackLabel ?? tab.id),
      })),
    [t]
  );
  const isSearchMode = submittedQuery.trim().length > 0;
  const datasetByMode = isSearchMode ? ADD_NEWS_SEARCH_DATASET : defaultDataset;

  const activeResultSet = useMemo(() => {
    const dataset = datasetByMode[activeTab] ?? datasetByMode.top;
    const limitedNews = (dataset.news ?? []).slice(0, ADD_NEWS_TO_LIST_LIMITS.searchResultsMaxNews);
    return { ...dataset, news: limitedNews };
  }, [activeTab, datasetByMode]);

  // New searches always start from the top tab and top scroll position.
  useEffect(() => {
    setActiveTab("top");
    const node = resultsScrollRef.current;
    if (node) node.scrollTop = 0;
  }, [submittedQuery]);

  // Clearing the input exits search mode without requiring an explicit submit.
  useEffect(() => {
    if (searchValue.trim() === "" && submittedQuery !== "") {
      setSubmittedQuery("");
    }
  }, [searchValue, submittedQuery]);

  const handleSubmit = (event) => {
    event.preventDefault();
    setSubmittedQuery(searchValue.trim());
  };


  const scrollClasses = [styles.resultsScrollArea].join(" ");

  const targetListName = getListDisplayName(targetList, t);
  const listHeadline = targetListName
    ? t("search.addResultsTo", { listName: targetListName }, `Añadir a "${targetListName}"`)
    : t("search.addResultsDefault", {}, "Añadir a la lista");

  const queryLabel = isSearchMode
    ? t("search.showingResults", { query: submittedQuery }, `Mostrando resultados para "${submittedQuery}"`)
    : t("lists.showingProfilePosts", {}, "Mostrando publicaciones de tu perfil");

  return (
    <section className={styles.searchResults} aria-label={t("lists.addNewsAria", {}, "Añadir noticias a una lista")}>
      <div className={scrollClasses} ref={resultsScrollRef}>
        
        {/* Sticky header */}
        <div className={styles.resultsSticky}>
          <form
            className={`${styles.searchRow} ${styles.searchHeader}`.trim()}
            onSubmit={handleSubmit}
          >
            <IconButton
              className={styles.backButton}
              icon="fa-solid fa-arrow-left"
              label={t("lists.backToList", {}, "Volver a la lista")}
              onClick={onBack}
            />
            <button
              type="button"
              className={styles.filterButton}
              aria-label={t("search.filterResults", {}, "Filtrar resultados")}
            >
              <i className="fa-solid fa-sliders" aria-hidden="true"></i>
            </button>
            <label className={styles.searchField}>
              <i className="fa-solid fa-magnifying-glass" aria-hidden="true"></i>
              <input
                type="search"
                placeholder={t("aside.searchPlaceholder", {}, "Buscar noticias")}
                aria-label={t("aside.searchAria", {}, "Buscar noticias")}
                value={searchValue}
                maxLength={SEARCH_INPUT_LIMITS.maxLength}
                onChange={(e) => setSearchValue(e.target.value)}
              />
            </label>
          </form>
        </div>

        {/* Results body */}
        <div className={styles.resultsBody}>
          <header className={styles.resultsHeader}>
            <div className={styles.resultsHeadline}>
              <h1 className={styles.sectionTitle}>{listHeadline}</h1>
              <p className={styles.queryLabel}>{queryLabel}</p>
            </div>

            <TabsNav
              ariaLabel={t("search.filterResults", {}, "Filtrar resultados")}
              className={styles.resultsNav}
              tabs={localizedTabs}
              activeTab={activeTab}
              onTabChange={setActiveTab}
            />
          </header>

          {/* News list */}
          {activeResultSet.news.length > 0 ? (
            <section aria-label={t("lists.availablePosts", {}, "Publicaciones disponibles")}>
              <FeedItemList
                type={FEED_ITEM_TYPE.news}
                items={activeResultSet.news}
                showEmptyState={false}
                feedBehaviorContract={feedBehaviorContract}
                onEditNews={onEditNews}
              />
            </section>
          ) : (
            <p className={styles.emptyState}>{t("search.noResults", {}, "No hay publicaciones para mostrar todavía.")}</p>
          )}
        </div>
      </div>
    </section>
  );
}
