import exploreSharedStyles from "../shared/ExploreShared.module.css";
import styles from "./SearchResults.module.css";
import { SearchHighlightProvider } from "@/components/texts/HighlightedText";
import { SEARCH_RESULT_TABS } from "./feature-data/searchResults.selectors";
import { NavigationSidebar } from "@/components/menus/NavigationSidebar";
import SearchResultsAside from "./parts/SearchResultsAside/SearchResultsAside";
import { SEARCH_INPUT_LIMITS } from "@/features/search/config/searchLimits";
import ExploreSearchBar from "@/components/bars/ExploreSearchBar";
import { SidebarActionsProvider } from "@/contexts/SidebarActionsContext";
import { useI18n } from "@/i18n/I18nContext";
import EmptyState from "@/components/feedback/EmptyState";
import { PostProfileProvider } from "@/components/posts/contexts";
import SearchResultsHeader from "./parts/SearchResultsHeader/SearchResultsHeader";
import PeopleResultsList from "./parts/PeopleResultsList/PeopleResultsList";
import NewsResultsList from "./parts/NewsResultsList/NewsResultsList";
import AppThreeColumnScreen from "@/layout/AppThreeColumnScreen";
import useSearchResultsController from "./hooks/useSearchResultsController";
import { NAV_DESTINATIONS } from "@/application/navigation/sections";

/**
 * Renders search results inside Explore.
 *
 * State orchestration, navigation, and post behavior live in
 * `useSearchResultsController`.
 */
export default function SearchResultsView() {
  const { t } = useI18n();
  const {
    refs,
    search,
    results,
    post,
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
    isLoadingSearch,
    peopleLoadMore,
    newsLoadMore,
  } = results;
  const {
    postBehaviorContract,
    handleEditPost,
  } = post;

  const searchResultsMain = (
    <SearchHighlightProvider query={submittedQuery}>
    <section
      className={`${exploreSharedStyles.explorePost} ${styles.searchResults}`.trim()}
      aria-label={t("search.searchResults", {}, "Search results")}
    >
      <div className={styles.resultsScrollArea} ref={resultsScrollRef}>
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
              loadMore={peopleLoadMore}
              onOpenProfile={people.handleProfileOpen}
            />
          ) : null}

          {activeSections.showNewsSection ? (
            <NewsResultsList
              news={activeResultSet.news}
              loadMore={newsLoadMore}
              postBehaviorContract={postBehaviorContract}
              onEditNews={handleEditPost}
            />
          ) : null}

          {isLoadingSearch && activeSections.isEmpty ? (
            <p role="status">{t("messages.loadingContent", {}, "Loading content...")}</p>
          ) : activeSections.isEmpty ? (
            <EmptyState
              icon="fa-solid fa-magnifying-glass"
              iconLabel={t("search.emptyIconAria", {}, "Search")}
              title={t("search.noResults", {}, "No results available in this tab yet.")}
              description={t("search.emptyDescription", {}, "Try different keywords or explore trending topics to find what you're looking for.")}
              actionLabel={t("search.exploreTrending", {}, "Explore trending")}
              onAction={() => sidebarActions.onNavigate?.(NAV_DESTINATIONS.EXPLORE)}
            />
          ) : null}
        </div>
      </div>
    </section>
    </SearchHighlightProvider>
  );

  const searchResultsAside = (
    <SearchResultsAside
      featuredSources={aside.featuredSources}
      featuredSourcesError={aside.featuredSourcesError}
      onItemClick={aside.handleOpenProfile}
    />
  );

  return (
    <SidebarActionsProvider value={sidebarActions}>
      <PostProfileProvider onOpenProfile={people.handleProfileOpen}>
        <AppThreeColumnScreen
          sidebar={<NavigationSidebar />}
          main={searchResultsMain}
          aside={searchResultsAside}
          scrollContainerRef={contentRegionRef}
          asideRef={asideRef}
          layoutClassName={exploreSharedStyles.exploreLayout}
          contentClassName={exploreSharedStyles.contentArea}
          asideClassName={exploreSharedStyles.rightRail}
        />
      </PostProfileProvider>
    </SidebarActionsProvider>
  );
}