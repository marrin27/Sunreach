import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

import exploreSharedStyles from "../shared/ExploreShared.module.css";
import layoutStyles from "../../../shared/layout/AppLayout.module.css";
import threeColumnStyles from "../../../shared/layout/ThreeColumnLayout.module.css";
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
import { communityVoices } from "../../../shared/repositories/exploreRepository";
import { getInitials } from "../../../shared/utils/trends";
import { LIMITS } from "../../../shared/constants/constants";
import ExploreSearchBar from "../../../components/uiUtils/ExploreSearchBar";
import { getProfileByHandle } from "../../../shared/repositories/profile/selectors";
import useParallelAsideScroll from "../../../shared/utils/useParallelAsideScroll";
import { useScrollRestore } from "../../../shared/hooks/useScrollRestore";
import useProfileNavigation from "../../../shared/hooks/useProfileNavigation";
import useRememberState from "../../../shared/hooks/useRememberState";
import useDetailSelection from "../../../shared/hooks/useDetailSelection";
import { useFeedInteraction } from "../../../shared/contexts/FeedInteractionContext";
import { useAppShell } from "../../../shared/contexts/AppShellContext";
import { SidebarActionsProvider } from "../../../shared/contexts/SidebarActionsContext";
import { useViewStateScope } from "../../../shared/contexts/ViewStateScopeContext";
import { useExploreSearchContext } from "../../../shared/contexts/ExploreSearchContext";
import { NewsProfileProvider } from "../../../shared/contexts/NewsProfileContext";
import useQueryHydration from "../../../shared/hooks/useQueryHydration";
import useViewNavigationActions from "../../../shared/hooks/useViewNavigationActions";
import usePersistOnUnmount from "../../../shared/hooks/usePersistOnUnmount";
import SearchResultsHeader from "./SearchResultsHeader/SearchResultsHeader";
import PeopleResultsList from "./PeopleResultsList/PeopleResultsList";
import NewsResultsList from "./NewsResultsList/NewsResultsList";

/**
 * Vista dedicada a mostrar resultados ficticios de búsqueda dentro de Explorar.
 * Mantiene la misma estructura de tres columnas y reutiliza el aside editorial
 * existente, simulando la disposición observada en la captura de referencia.
 */
export default function SearchResultsView() {
  const {
    searchValue,
    submittedQuery,
    onSearchValueChange,
    onSubmitSearch,
    onBack,
  } = useExploreSearchContext();
  const viewStateScope = useViewStateScope();
  const resolvedInitialActiveTab =
    viewStateScope?.initialActiveTab ?? "top";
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
  // Controla qué pestaña de resultados está activa (Top, Recientes o Personas).
  const [activeTab, setActiveTab] = useState(resolvedInitialActiveTab);
  // Referencia al contenedor desplazable para recordar la posición actual del listado.
  const resultsScrollRef = useRef(null);
  const contentRegionRef = useRef(null);
  const asideRef = useRef(null);
  const {
    selectedId: selectedNewsId,
    setSelectedId: setSelectedNewsId,
    detailConversationMode,
    openDetail,
    openDiscussion,
    closeDetail,
  } = useDetailSelection({ initialSelectedId: resolvedInitialSelectedNewsId });
  const { registerInteractionHandlers, closeFeedDetail, openFeedDetail } = useFeedInteraction();

  const { rememberState: rememberSearchHook, didRememberRef, latestScrollTopRef } = useScrollRestore({
    scrollContainerRef: resultsScrollRef,
    initialScrollTop: resolvedInitialScrollTop,
    isDetailOpen: !!selectedNewsId,
  });
  const {
    hydrateOncePerEntity,
    shouldSkipSubmittedReset,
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

    return (
      Object.values(searchDataset)
        .flatMap((set) => set.news ?? [])
        .find((news) => news.id === selectedNewsId) ?? null
    );
  }, [activeResultSet, searchDataset, selectedNewsId]);

  // Siempre que cambie el texto confirmado volvemos a la pestaña principal.
  useEffect(() => {
    if (shouldSkipSubmittedReset(submittedQuery)) {
      return;
    }

    setActiveTab("top");
    setSelectedNewsId(null);
  }, [setSelectedNewsId, shouldSkipSubmittedReset, submittedQuery]);

  useEffect(() => {
    hydrateOncePerEntity(() => {
      setActiveTab(resolvedInitialActiveTab);
      setSelectedNewsId(resolvedInitialSelectedNewsId);
      latestScrollTopRef.current = resolvedInitialScrollTop ?? 0;
    });
  }, [
    hydrateOncePerEntity,
    resolvedInitialActiveTab,
    resolvedInitialScrollTop,
    resolvedInitialSelectedNewsId,
    latestScrollTopRef,
    setSelectedNewsId,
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

  const handleTabChange = (tabId) => {
    setActiveTab(tabId);
  };

  const handleProfileOpen = useProfileNavigation({
    onOpenProfile,
    rememberState: rememberSearchState,
    originView: "explore-search",
    originSection: "Explorar",
    markRememberedRef: didRememberRef,
  });

  const {
    handleNavigate,
    handleAddNews,
    handleLogout,
  } = useViewNavigationActions({
    rememberState: rememberSearchState,
    didRememberRef,
    onNavigateSection,
    onRequestAddNews,
    onLogout,
    originView: "explore",
    originSection: "Explorar",
    markRememberOnLogout: false,
    getAddNewsPayload: () => ({
      searchQuery: submittedQuery,
    }),
  });

  const handleSelectNews = useCallback((news, options = {}) => {
    if (!news) {
      return;
    }

    // Congelamos la posición actual antes de mostrar el panel de detalle.
    rememberSearchState();
    openFeedDetail?.({ entityType: "news", entity: news, options });
    openDetail(news.id, options);
  }, [openDetail, openFeedDetail, rememberSearchState]);

  useEffect(() => {
    return registerInteractionHandlers({
      openNewsDetail: (news, options = {}) => {
        if (!news?.id) return;
        handleSelectNews(news, options);
      },
    });
  }, [handleSelectNews, registerInteractionHandlers]);

  const handleOpenDiscussionShortcut = (news) => {
    if (!news) {
      return;
    }

    rememberSearchState();
    openDiscussion(news.id);
  };

  const handleEditNews = (news) => {
    if (!news) {
      return;
    }

    const snapshot = rememberSearchState();
    didRememberRef.current = true;
    onRequestAddNews?.({
      originView: "explore",
      originSection: "Explorar",
      stateSnapshot: snapshot,
      searchQuery: submittedQuery,
      presetNews: news,
    });
  };

  const handleCloseNewsDetail = () => {
    closeFeedDetail?.();
    closeDetail();
  };

  const resultsScrollClassName = [styles.resultsScrollArea];
  if (selectedNews) {
    resultsScrollClassName.push(styles.resultsScrollLocked);
  }

  return (
    <SidebarActionsProvider
      value={{
        onNavigate: handleNavigate,
        onAddNews: handleAddNews,
        onLogout: handleLogout,
      }}
    >
      <NewsProfileProvider onOpenProfile={handleProfileOpen}>
      <div className={`${layoutStyles.page} ${exploreSharedStyles.explorePage}`}>
      <div className={`${layoutStyles.layout} ${exploreSharedStyles.exploreLayout}`}>
        <NavigationSidebar
          className={layoutStyles.sidebarRail}
        />

        <div
          ref={contentRegionRef}
          className={`${layoutStyles.contentRegion} ${threeColumnStyles.threeColumnLayout} ${exploreSharedStyles.contentArea}`.trim()}
        >
          <div className={threeColumnStyles.threeColumnMain}>
            <section
              className={`${exploreSharedStyles.exploreFeed} ${styles.searchResults}`.trim()}
              aria-label="Resultados de búsqueda"
            >
<div
  className={resultsScrollClassName.join(" ")}
  ref={resultsScrollRef}
>
  {selectedNews ? (
    <NewsDetailPanel
      news={selectedNews}
      className={styles.resultsDetailPanel}
      onBack={handleCloseNewsDetail}
      backButtonAriaLabel="Volver a los resultados"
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
          filterAriaLabel="Abrir filtros de búsqueda"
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
          onTabChange={handleTabChange}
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
            onOpenDiscussion={handleOpenDiscussionShortcut}
            onEditNews={handleEditNews}
          />
        ) : null}

        {activeSections.isEmpty ? (
          <p className={styles.emptyState}>
            No hay resultados disponibles en esta pestaña todavía.
          </p>
        ) : null}
      </div>
    </>
  )}
</div>
            </section>
          </div>

          <aside
            ref={asideRef}
            className={`${threeColumnStyles.threeColumnAside} ${exploreSharedStyles.rightRail}`.trim()}
            aria-label="foro"
          >
            <div
              className={threeColumnStyles.threeColumnAsideInner}
              data-aside-inner
            >
              {/* Reutilizamos el panel de fuentes destacadas para los resultados de búsqueda. */}
              <FeaturedSourcesPanel
                title="Fuentes destacadas"
                titleId="explore-search-featured-sources-title"
                items={communityVoices.map((voice) => ({
                  id: voice.id,
                  displayName: voice.name,
                  handle: voice.handle,
                  initials: getInitials(voice.name),
                  description: voice.bio,
                  avatarColor: voice.accent,
                }))}
                headerActionLabel="Ver todas las recomendaciones"
                onItemClick={(item) => {
                  const resolvedProfile = getProfileByHandle(item.handle, item);
                  handleProfileOpen(resolvedProfile ?? item);
                }}
              />
            </div>
          </aside>
        </div>
      </div>
      </div>
    </NewsProfileProvider>
    </SidebarActionsProvider>
  );
}
