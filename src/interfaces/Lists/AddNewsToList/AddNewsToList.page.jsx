import {
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

import styles from "./AddNewsToList.module.css";
import {
  ADD_NEWS_TO_LIST_LIMITS,
  ADD_NEWS_TO_LIST_TABS,
  EMPTY_ADD_NEWS_DATASET,
  listAddNewsDefaultDataset,
  listAddNewsSearchDataset,
} from "./feature-data";
import { SEARCH_INPUT_LIMITS } from "@/features/search/config/searchLimits";
import { TabsNav } from "@/components/menus/TabsNav";
import IconButton from "@/components/buttons/IconButton";
import { POST_ITEM_TYPE, PostItemList } from "@/components/posts";
import { useAddNewsToListContext } from "../contexts/AddNewsToListContext";
import { useI18n } from "@/i18n/I18nContext";
import { getListDisplayName } from "@/features/lists/model/listFormatting";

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
    postBehaviorContract,
    onEditNews,
  } = useAddNewsToListContext();
  const [searchValue, setSearchValue] = useState("");
  const [submittedQuery, setSubmittedQuery] = useState("");
  const [activeTab, setActiveTab] = useState("top");

  const resultsScrollRef = useRef(null);

  const [datasetByMode, setDatasetByMode] = useState(EMPTY_ADD_NEWS_DATASET);
  const localizedTabs = useMemo(
    () =>
      ADD_NEWS_TO_LIST_TABS.map((tab) => ({
        ...tab,
        label: t(tab.labelKey, {}, tab.fallbackLabel ?? tab.id),
      })),
    [t]
  );
  const isSearchMode = submittedQuery.trim().length > 0;

  const activeResultSet = useMemo(() => {
    const dataset = datasetByMode[activeTab] ?? datasetByMode.top;
    const limitedNews = (dataset.news ?? []).slice(0, ADD_NEWS_TO_LIST_LIMITS.searchResultsMaxNews);
    return { ...dataset, news: limitedNews };
  }, [activeTab, datasetByMode]);

  // Loads the user's own news, or the search results once a query is submitted.
  useEffect(() => {
    let isActive = true;
    const query = submittedQuery.trim();
    const request = query ? listAddNewsSearchDataset(query) : listAddNewsDefaultDataset();

    request
      .then((dataset) => {
        if (isActive) setDatasetByMode(dataset);
      })
      .catch(() => {
        if (isActive) setDatasetByMode(EMPTY_ADD_NEWS_DATASET);
      });

    return () => {
      isActive = false;
    };
  }, [submittedQuery]);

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
    ? t("search.addResultsTo", { listName: targetListName }, `Add to "${targetListName}"`)
    : t("search.addResultsDefault", {}, "Add to list");

  const queryLabel = isSearchMode
    ? t("search.showingResults", { query: submittedQuery }, `Showing results for "${submittedQuery}"`)
    : t("lists.showingProfilePosts", {}, "Showing your profile posts");

  return (
    <section className={styles.searchResults} aria-label={t("lists.addNewsAria", {}, "Add news to a list")}>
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
              label={t("lists.backToList", {}, "Back to list")}
              onClick={onBack}
            />
            <button
              type="button"
              className={styles.filterButton}
              aria-label={t("search.filterResults", {}, "Filter results")}
            >
              <i className="fa-solid fa-sliders" aria-hidden="true"></i>
            </button>
            <label className={styles.searchField}>
              <i className="fa-solid fa-magnifying-glass" aria-hidden="true"></i>
              <input
                type="search"
                placeholder={t("aside.searchPlaceholder", {}, "Search news")}
                aria-label={t("aside.searchAria", {}, "Search news")}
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
              ariaLabel={t("search.filterResults", {}, "Filter results")}
              className={styles.resultsNav}
              tabs={localizedTabs}
              activeTab={activeTab}
              onTabChange={setActiveTab}
            />
          </header>

          {/* News list */}
          {activeResultSet.news.length > 0 ? (
            <section aria-label={t("lists.availablePosts", {}, "Available posts")}>
              <PostItemList
                type={POST_ITEM_TYPE.news}
                items={activeResultSet.news}
                showEmptyState={false}
                postBehaviorContract={postBehaviorContract}
                onEditNews={onEditNews}
              />
            </section>
          ) : (
            <p className={styles.emptyState}>{t("search.noResults", {}, "No results available in this tab yet.")}</p>
          )}
        </div>
      </div>
    </section>
  );
}
