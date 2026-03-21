import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

import exploreSharedStyles from "../shared/ExploreShared.module.css";
import layoutStyles from "../../../shared/styles/AppLayout.module.css";
import threeColumnStyles from "../../../shared/styles/ThreeColumnLayout.module.css";
import styles from "./SearchResults.module.css";
import {
  buildSearchResultDataset,
  getSearchActiveSections,
  selectSearchTabResultSet,
  searchResultTabs,
} from "./SearchResults.selectors";
import { PostDetailPanel } from "../../../components/feeds";
import { NavigationSidebar } from "../../../components/menus/NavigationSidebar";
import FeaturedSourcesPanel from "../../../components/aside/FeaturedSourcesPanel";
import { communityVoices } from "../../../shared/repositories/exploreRepository";
import { getInitials } from "../../../shared/utils/trends";
import { LIMITS } from "../../../shared/constants/constants";
import ExploreSearchBar from "../../../components/uiUtils/ExploreSearchBar";
import {
  getProfileByHandle,
} from "../../../shared/repositories/profileRepository";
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
import { PostProfileProvider } from "../../../shared/contexts/PostProfileContext";
import useQueryHydration from "../../../shared/hooks/useQueryHydration";
import useViewNavigationActions from "../../../shared/hooks/useViewNavigationActions";
import usePersistOnUnmount from "../../../shared/hooks/usePersistOnUnmount";
import SearchResultsHeader from "./SearchResultsHeader/SearchResultsHeader";
import PeopleResultsList from "./PeopleResultsList/PeopleResultsList";
import PostsResultsList from "./PostsResultsList/PostsResultsList";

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
  const resolvedInitialSelectedPostId =
    viewStateScope?.initialSelectedPostId ?? null;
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
    selectedId: selectedPostId,
    setSelectedId: setSelectedPostId,
    detailConversationMode,
    openDetail,
    openDiscussion,
    closeDetail,
  } = useDetailSelection({ initialSelectedId: resolvedInitialSelectedPostId });
  const { registerInteractionHandlers, closeFeedDetail, openFeedDetail } = useFeedInteraction();

  const { rememberState: rememberSearchHook, didRememberRef, latestScrollTopRef } = useScrollRestore({
    scrollContainerRef: resultsScrollRef,
    initialScrollTop: resolvedInitialScrollTop,
    isDetailOpen: !!selectedPostId,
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
        maxPosts: LIMITS.searchResultsMaxPosts,
      }),
    [activeTab, searchDataset]
  );
  const activeSections = useMemo(
    () => getSearchActiveSections({ activeTab, resultSet: activeResultSet }),
    [activeResultSet, activeTab]
  );

  const selectedPost = useMemo(() => {
    if (!selectedPostId) {
      return null;
    }

    const activeMatch = (activeResultSet.posts ?? []).find(
      (post) => post.id === selectedPostId
    );
    if (activeMatch) {
      return activeMatch;
    }

    return (
      Object.values(searchDataset)
        .flatMap((set) => set.posts ?? [])
        .find((post) => post.id === selectedPostId) ?? null
    );
  }, [activeResultSet, searchDataset, selectedPostId]);

  // Siempre que cambie el texto confirmado volvemos a la pestaña principal.
  useEffect(() => {
    if (shouldSkipSubmittedReset(submittedQuery)) {
      return;
    }

    setActiveTab("top");
    setSelectedPostId(null);
  }, [setSelectedPostId, shouldSkipSubmittedReset, submittedQuery]);

  useEffect(() => {
    hydrateOncePerEntity(() => {
      setActiveTab(resolvedInitialActiveTab);
      setSelectedPostId(resolvedInitialSelectedPostId);
      latestScrollTopRef.current = resolvedInitialScrollTop ?? 0;
    });
  }, [
    hydrateOncePerEntity,
    resolvedInitialActiveTab,
    resolvedInitialScrollTop,
    resolvedInitialSelectedPostId,
    latestScrollTopRef,
    setSelectedPostId,
  ]);

  const { remember: rememberSearchState } = useRememberState({
    rememberState: rememberSearchHook,
    didRememberRef,
    onRememberState: resolvedRememberState,
    getBasePayload: () => ({
      activeTab,
      selectedPostId,
      searchQuery: submittedQuery,
    }),
  });

  usePersistOnUnmount({
    didRememberRef,
    persist: rememberSearchState,
  });

  useEffect(() => {
    if (!selectedPostId) {
      return;
    }

    // Si la pestaña activa cambia a un conjunto sin la publicación abierta
    // forzamos el cierre para evitar referencias inválidas.
    const stillExists = Object.values(searchDataset).some((set) =>
      (set.posts ?? []).some((post) => post.id === selectedPostId)
    );

    if (!stillExists) {
      setSelectedPostId(null);
    }
  }, [activeTab, searchDataset, selectedPostId, setSelectedPostId]);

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

  const handleSelectPost = useCallback((post, options = {}) => {
    if (!post) {
      return;
    }

    // Congelamos la posición actual antes de mostrar el panel de detalle.
    rememberSearchState();
    openFeedDetail?.({ entityType: "news", entity: post, options });
    openDetail(post.id, options);
  }, [openDetail, openFeedDetail, rememberSearchState]);

  useEffect(() => {
    return registerInteractionHandlers({
      openPostDetail: (post, options = {}) => {
        if (!post?.id) return;
        handleSelectPost(post, options);
      },
    });
  }, [handleSelectPost, registerInteractionHandlers]);

  const handleOpenDiscussionShortcut = (post) => {
    if (!post) {
      return;
    }

    rememberSearchState();
    openDiscussion(post.id);
  };

  const handleEditPost = (post) => {
    if (!post) {
      return;
    }

    const snapshot = rememberSearchState();
    didRememberRef.current = true;
    onRequestAddNews?.({
      originView: "explore",
      originSection: "Explorar",
      stateSnapshot: snapshot,
      searchQuery: submittedQuery,
      presetPost: post,
    });
  };

  const handleClosePostDetail = () => {
    closeFeedDetail?.();
    closeDetail();
  };

  const resultsScrollClassName = [styles.resultsScrollArea];
  if (selectedPost) {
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
      <PostProfileProvider onOpenProfile={handleProfileOpen}>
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
  {selectedPost ? (
    <PostDetailPanel
      post={selectedPost}
      className={styles.resultsDetailPanel}
      onBack={handleClosePostDetail}
      backButtonAriaLabel="Volver a los resultados"
      onEditPost={handleEditPost}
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

        {activeSections.showPostsSection ? (
          <PostsResultsList
            posts={activeResultSet.posts}
            onOpenDiscussion={handleOpenDiscussionShortcut}
            onEditPost={handleEditPost}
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
    </PostProfileProvider>
    </SidebarActionsProvider>
  );
}
