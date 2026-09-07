import exploreSharedStyles from "../shared/ExploreShared.module.css";
import styles from "./SearchResults.module.css";
import { SEARCH_RESULT_TABS } from "./feature-data/searchResults.selectors";
import { NewsDetailPanel } from "@/components/feeds";
import { NavigationSidebar } from "@/components/menus/NavigationSidebar";
import SearchResultsAside from "./parts/SearchResultsAside/SearchResultsAside";
import { SEARCH_INPUT_LIMITS } from "@/features/search/config/searchLimits";
import ExploreSearchBar from "@/components/bars/ExploreSearchBar";
import { SidebarActionsProvider } from "@/components/menus/NavigationSidebar/context/SidebarActionsContext";
import { useI18n } from "@/i18n/I18nContext";
import EmptyState from "@/components/feedback/EmptyState";
import { NewsProfileProvider } from "@/components/feeds/profileActions/NewsProfileContext";
import SearchResultsHeader from "./parts/SearchResultsHeader/SearchResultsHeader";
import PeopleResultsList from "./parts/PeopleResultsList/PeopleResultsList";
import NewsResultsList from "./parts/NewsResultsList/NewsResultsList";
import AppThreeColumnScreen from "@/layout/AppThreeColumnScreen";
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

  const searchResultsMain = (
    <section
      className={`${exploreSharedStyles.exploreFeed} ${styles.searchResults}`.trim()}
      aria-label={t("search.searchResults", {}, "Search results")}
    >
      <div className={resultsScrollClassName.join(" ")} ref={resultsScrollRef}>
        {selectedNews ? (
          <NewsDetailPanel
            news={selectedNews}
            className={styles.resultsDetailPanel}
            onBack={handleCloseNewsDetail}
            backButtonAriaLabel={t("search.backToResults", {}, "Back to results")}
            onEditNews={handleEditNews}
            visibilityRootRef={contentRegionRef}
            initialConversationMode={detailConversationMode}
            autoFocusComposer={detailConversationMode === "contribution"}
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
                filterAriaLabel={t("search.openFilters", {}, "Open search filters")}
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
                <EmptyState
                  icon="fa-solid fa-magnifying-glass"
                  iconLabel={t("search.emptyIconAria", {}, "Search")}
                  title={t("search.noResults", {}, "No results available in this tab yet.")}
                  description={t("search.emptyDescription", {}, "Try different keywords or explore trending topics to find what you're looking for.")}
                  actionLabel={t("search.exploreTrending", {}, "Explore trending")}
                  onAction={() => sidebarActions.onNavigate?.("Explore")}
                />
              ) : null}
            </div>
          </>
        )}
      </div>
    </section>
  );

 const searchResultsAside = (
    <SearchResultsAside featuredSources={aside.featuredSources} onOpenProfile={aside.handleFeaturedSourceClick} />
  );

  return (
    <SidebarActionsProvider value={sidebarActions}>
      <NewsProfileProvider onOpenProfile={people.handleProfileOpen}>
        <AppThreeColumnScreen
          sidebar={<NavigationSidebar />}
          main={searchResultsMain}
          aside={searchResultsAside}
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
