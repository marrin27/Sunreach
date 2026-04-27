import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
} from "react";

import exploreSharedStyles from "../shared/ExploreShared.module.css";
import styles from "./SearchResults.module.css";
import {
  buildSearchResultDataset,
  getSearchActiveSections,
  selectSearchTabResultSet,
  searchResultTabs,
} from "./SearchResults.selectors";
import { NewsDetailPanel } from "../../../components/feeds";
import { NavigationSidebar } from "../../../components/menus/NavigationSidebar";
import FeaturedSourcesPanel from "../../../components/aside/FeaturedSourcesPanel";
import { communityVoices } from "../../../features/explore/repositories/exploreRepository";
import { getInitials } from "../../../shared/utils/trends";
import { LIMITS } from "../../../shared/constants/constants";
import ExploreSearchBar from "../../../components/uiUtils/ExploreSearchBar";
import { getProfileByHandle } from "../../../shared/repositories/profile/selectors";
import useParallelAsideScroll from "../../../shared/utils/useParallelAsideScroll";
import { useScrollRestore } from "../../../shared/hooks/useScrollRestore";
import useProfileNavigation from "../../../shared/hooks/useProfileNavigation";
import useRememberState from "../../../shared/hooks/useRememberState";
import useDetailSelection from "../../../shared/hooks/useDetailSelection";
import { useAppShell } from "../../../shared/contexts/AppShellContext";
import { SidebarActionsProvider } from "../../../shared/contexts/SidebarActionsContext";
import { useViewStateScope } from "../../../shared/contexts/ViewStateScopeContext";
import { useExploreSearchContext } from "../../../shared/contexts/ExploreSearchContext";
import { useFeedInteraction } from "../../../shared/contexts/FeedInteractionContext";
import { useI18n } from "../../../shared/contexts/I18nContext";
import { NewsProfileProvider } from "../../../shared/contexts/NewsProfileContext";
import useQueryHydration from "../../../shared/hooks/useQueryHydration";
import useViewNavigationActions from "../../../shared/hooks/useViewNavigationActions";
import usePersistOnUnmount from "../../../shared/hooks/usePersistOnUnmount";
import SearchResultsHeader from "./SearchResultsHeader/SearchResultsHeader";
import PeopleResultsList from "./PeopleResultsList/PeopleResultsList";
import NewsResultsList from "./NewsResultsList/NewsResultsList";
import AppThreeColumnScreen from "../../../shared/layout/AppThreeColumnScreen";
import { createSearchResultsFeedBehaviorContract } from "./SearchResultsFeedAdapter";
import { buildSearchResultsPath } from "../../../app/next/routing/helpers/viewRouteHelpers";

/**
 * Vista dedicada a mostrar resultados ficticios de búsqueda dentro de Explorar.
 * Mantiene la misma estructura de tres columnas y reutiliza el aside editorial
 * existente, simulando la disposición observada en la captura de referencia.
 */
export default function SearchResultsView() {
  const { t } = useI18n();
  const {
    searchValue,
    submittedQuery,
    activeTab,
    onSearchValueChange,
    onSubmitSearch,
    onTabChange,
    onBack,
  } = useExploreSearchContext();
  const viewStateScope = useViewStateScope();
  const resolvedInitialScrollTop =
    viewStateScope?.initialScrollTop ?? 0;
  const resolvedInitialSelectedNewsId =
    viewStateScope?.initialSelectedNewsId ?? null;
  const resolvedInitialSearchQuery =
    viewStateScope?.initialSearchQuery ?? "";
  const resolvedRememberState =
    viewStateScope?.onRememberState;
  const {
    onNavigateSection,
    onLogout,
    onRequestAddNews,
    onOpenProfile,
  } = useAppShell();
  // Referencia al contenedor desplazable para recordar la posición actual del listado.
  const resultsScrollRef = useRef(null);
  const contentRegionRef = useRef(null);
  const asideRef = useRef(null);
  const {
    selectedId: selectedNewsId,
    setSelectedId: setSelectedNewsId,
    detailConversationMode,
    openDetail,
    closeDetail,
  } = useDetailSelection({ initialSelectedId: resolvedInitialSelectedNewsId });
  const { openFeedDetail } = useFeedInteraction();


  const { rememberState: rememberSearchHook, didRememberRef, latestScrollTopRef } = useScrollRestore({
    scrollContainerRef: resultsScrollRef,
    initialScrollTop: resolvedInitialScrollTop,
    isDetailOpen: !!selectedNewsId,
  });
  const {
    hydrateOncePerEntity,
  } = useQueryHydration({
    entityId: resolvedInitialSearchQuery || "search-results",
    restoredQuery: resolvedInitialSearchQuery,
  });
  useParallelAsideScroll({ asideRef, scrollContainerRef: contentRegionRef });

  const searchDataset = useMemo(() => buildSearchResultDataset(), []);

  // Recupera el bloque de datos ficticios asociado a la pestaña actual.
  const activeResultSet = useMemo(
    () =>
      selectSearchTabResultSet({
        activeTab,
        dataset: searchDataset,
        maxNews: LIMITS.searchResultsMaxNews,
      }),
    [activeTab, searchDataset]
  );
  const activeSections = useMemo(
    () => getSearchActiveSections({ activeTab, resultSet: activeResultSet }),
    [activeResultSet, activeTab]
  );

  const selectedNews = useMemo(() => {
    if (!selectedNewsId) {
      return null;
    }

    const activeMatch = (activeResultSet.news ?? []).find(
      (news) => news.id === selectedNewsId
    );
    if (activeMatch) {
      return activeMatch;
    }

    return null;
  }, [activeResultSet, selectedNewsId]);

  useEffect(() => {
    if (!selectedNewsId) {
      return;
    }

    // Si la pestaña activa cambia a un conjunto sin la publicación abierta
    // forzamos el cierre para evitar referencias inválidas.
    const stillExists = Object.values(searchDataset).some((set) =>
      (set.news ?? []).some((news) => news.id === selectedNewsId)
    );

    if (!stillExists) {
      setSelectedNewsId(null);
    }
  }, [activeTab, searchDataset, selectedNewsId, setSelectedNewsId]);

  // useScrollRestore observes and restores the scroll; no manual listeners needed here.

  const handleSubmit = (event) => {
    event.preventDefault();
    onSubmitSearch?.();
  };

  const handleProfileOpen = useProfileNavigation({
    onOpenProfile,
    rememberState: rememberSearchHook,
    originView: "explore-search",
    originSection: "Explorar",
    markRememberedRef: didRememberRef,
  });

  const {
    handleNavigate,
    handleAddNews,
    handleLogout,
  } = useViewNavigationActions({
    rememberState: rememberSearchHook,
    didRememberRef,
    onNavigateSection,
    onRequestAddNews,
    onLogout,
    originView: "explore",
    originSection: "Explorar",
  });

  useEffect(() => {
    hydrateOncePerEntity(() => {
      latestScrollTopRef.current = resolvedInitialScrollTop ?? 0;
    });
  }, [
    hydrateOncePerEntity,
    resolvedInitialScrollTop,
    latestScrollTopRef,
  ]);

  const { remember: rememberSearchState } = useRememberState({
    rememberState: rememberSearchHook,
    didRememberRef,
    onRememberState: resolvedRememberState,
    getBasePayload: () => ({
      activeTab,
      selectedNewsId,
      searchQuery: submittedQuery,
    }),
  });

  usePersistOnUnmount({
    didRememberRef,
    persist: rememberSearchState,
  });

  const searchResultsFeedBehaviorContract = useMemo(
    () =>
      createSearchResultsFeedBehaviorContract({
        openFeedDetail,
        originPath: buildSearchResultsPath(submittedQuery),
        rememberSearchState,
        onFallbackDetail: (news, options = {}) => openDetail(news.id, options),
      }),
    [openDetail, openFeedDetail, rememberSearchState, submittedQuery]
  );

  const handleCloseNewsDetail = useCallback(() => {
    closeDetail();
  }, [closeDetail]);

  const handleEditNews = useCallback((news) => {
    // Implementar edición si es necesario
  }, []);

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
                maxLength={LIMITS.searchMaxLength}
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
                  tabs={searchResultTabs}
                  activeTab={activeTab}
                  onTabChange={onTabChange}
                />

              {activeSections.showPeopleSection ? (
                <PeopleResultsList
                  people={activeResultSet.people}
                  onOpenProfile={handleProfileOpen}
                />
              ) : null}

              {activeSections.showNewsSection ? (
                <NewsResultsList
                  news={activeResultSet.news}
                  feedBehaviorContract={{
                    ...searchResultsFeedBehaviorContract,
                    onOpenProfile: handleProfileOpen,
                  }}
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
      items={communityVoices.map((voice) => ({
        id: voice.id,
        displayName: voice.name,
        handle: voice.handle,
        initials: getInitials(voice.name),
        description: voice.bio,
        avatarColor: voice.accent,
      }))}
      headerActionLabel={t("common.viewAllRecommendations", {}, "Ver todas las recomendaciones")}
      onItemClick={(item) => {
        const resolvedProfile = getProfileByHandle(item.handle, item);
        handleProfileOpen(resolvedProfile ?? item);
      }}
    />
  );

  return (
    <SidebarActionsProvider
      value={{
        onNavigate: handleNavigate,
        onAddNews: handleAddNews,
        onLogout: handleLogout,
      }}
    >
      <NewsProfileProvider onOpenProfile={handleProfileOpen}>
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
