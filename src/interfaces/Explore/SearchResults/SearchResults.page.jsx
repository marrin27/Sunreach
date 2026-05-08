import exploreSharedStyles from "../shared/ExploreShared.module.css";
import styles from "./SearchResults.module.css";
import { SEARCH_RESULT_TABS } from "./feature-data/searchResults.selectors";
import { NewsDetailPanel } from "../../../components/feeds";
import { NavigationSidebar } from "../../../components/menus/NavigationSidebar";
import FeaturedSourcesPanel from "../../../components/aside/FeaturedSourcesPanel";
import { SEARCH_INPUT_LIMITS } from "../../../components/uiUtils/search/searchLimits";
import ExploreSearchBar from "../../../components/uiUtils/Bars/ExploreSearchBar";
import { SidebarActionsProvider } from "@/components/menus/NavigationSidebar/context/SidebarActionsContext";
import { useI18n } from "@/i18n/I18nContext";
import { NewsProfileProvider } from "@/components/feeds/profileActions/NewsProfileContext";
import SearchResultsHeader from "./parts/SearchResultsHeader/SearchResultsHeader";
import PeopleResultsList from "./parts/PeopleResultsList/PeopleResultsList";
import NewsResultsList from "./parts/NewsResultsList/NewsResultsList";
import AppThreeColumnScreen from "../../../layout/AppThreeColumnScreen";
import useSearchResultsController from "./hooks/useSearchResultsController";

/**
 * Renders search results inside Explore.
 *
 * State orchestration, navigation, and feed behavior live in
 * `useSearchResultsController`.
 */
export default function SearchResultsView() {
  const { t } = useI18n();
  const {
    refs,
    search,
    results,
    feed,
    sidebarActions,
    people,
    aside,
  } = useSearchResultsController();
  const { resultsScrollRef, contentRegionRef, asideRef } = refs;
  const {
    searchValue,
    submittedQuery,
    activeTab,
    onSearchValueChange,
    onTabChange,
    onBack,
    handleSubmit,
  } = search;
  const {
    activeResultSet,
    activeSections,
    selectedNews,
    detailConversationMode,
  } = results;
  const {
    feedBehaviorContract,
    handleCloseNewsDetail,
    handleEditNews,
  } = feed;

  const resultsScrollClassName = [styles.resultsScrollArea];
  if (selectedNews) {
    resultsScrollClassName.push(styles.resultsScrollLocked);
  }

  const mainContent = (
    <section
      className={`${exploreSharedStyles.exploreFeed} ${styles.searchResults}`.trim()}
      aria-label={t("search.searchResults", {}, "Resultados de búsqueda")}
    >
      <div className={resultsScrollClassName.join(" ")} ref={resultsScrollRef}>
        {selectedNews ? (
          <NewsDetailPanel
            news={selectedNews}
            className={styles.resultsDetailPanel}
            onBack={handleCloseNewsDetail}
            backButtonAriaLabel={t("search.backToResults", {}, "Volver a los resultados")}
            onEditNews={handleEditNews}
            visibilityRootRef={contentRegionRef}
            initialConversationMode={detailConversationMode}
            autoFocusComposer={detailConversationMode === "discursion"}
          />
        ) : (
          <>
            <div className={styles.resultsSticky}>
              <ExploreSearchBar
                mode="search-results"
                value={searchValue}
                onValueChange={onSearchValueChange}
                onSubmit={handleSubmit}
                onClose={onBack}
                maxLength={SEARCH_INPUT_LIMITS.maxLength}
                filterAriaLabel={t("search.openFilters", {}, "Abrir filtros de búsqueda")}
                classNames={{
                  searchRow: exploreSharedStyles.searchRow,
                  searchRowSearchResults: styles.searchHeader,
                  backButton: styles.backButton,
                  filterButton: exploreSharedStyles.filterButton,
                  search: exploreSharedStyles.search,
                  searchField: exploreSharedStyles.searchField,
                  searchInput: exploreSharedStyles.searchInput,
                  searchInputCommandMode: exploreSharedStyles.searchInputCommandMode,
                  searchValueOverlay: exploreSharedStyles.searchValueOverlay,
                  searchCommandToken: exploreSharedStyles.searchCommandToken,
                }}
              />
            </div>

            <div className={styles.resultsBody}>
              <SearchResultsHeader
                submittedQuery={submittedQuery}
                tabs={SEARCH_RESULT_TABS}
                activeTab={activeTab}
                onTabChange={onTabChange}
              />

              {activeSections.showPeopleSection ? (
                <PeopleResultsList
                  people={activeResultSet.people}
                  onOpenProfile={people.handleProfileOpen}
                />
              ) : null}

              {activeSections.showNewsSection ? (
                <NewsResultsList
                  news={activeResultSet.news}
                  feedBehaviorContract={feedBehaviorContract}
                  onEditNews={handleEditNews}
                />
              ) : null}

              {activeSections.isEmpty ? (
                <p className={styles.emptyState}>
                  {t("search.noResults", {}, "No hay resultados disponibles en esta pestaña todavía.")}
                </p>
              ) : null}
            </div>
          </>
        )}
      </div>
    </section>
  );

  const asideContent = (
    <FeaturedSourcesPanel
      title={t("explore.featuredSourcesTitle", {}, "Fuentes destacadas")}
      titleId="explore-search-featured-sources-title"
      items={aside.featuredSources}
      headerActionLabel={t("common.viewAllRecommendations", {}, "Ver todas las recomendaciones")}
      onItemClick={aside.handleFeaturedSourceClick}
    />
  );

  return (
    <SidebarActionsProvider value={sidebarActions}>
      <NewsProfileProvider onOpenProfile={people.handleProfileOpen}>
        <AppThreeColumnScreen
          sidebar={<NavigationSidebar />}
          main={mainContent}
          aside={asideContent}
          scrollContainerRef={contentRegionRef}
          asideRef={asideRef}
          pageClassName={exploreSharedStyles.explorePage}
          layoutClassName={exploreSharedStyles.exploreLayout}
          contentClassName={exploreSharedStyles.contentArea}
          asideClassName={exploreSharedStyles.rightRail}
        />
      </NewsProfileProvider>
    </SidebarActionsProvider>
  );
}
