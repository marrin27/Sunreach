import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

import exploreStyles from "../Explore.module.css";
import layoutStyles from "../../../shared/styles/AppLayout.module.css";
import threeColumnStyles from "../../../shared/styles/ThreeColumnLayout.module.css";
import styles from "./SearchResults.module.css";
import { searchResultDataset, searchResultTabs } from "./SearchResults.data";
import { FEED_ITEM_TYPE, FeedItemList, PostDetailPanel } from "../../../components/feeds";
import { NavigationSidebar } from "../../../components/navigation/NavigationSidebar";
import { TabsNav } from "../../../components/navigation/TabsNav";
import IconButton from "../../../components/ui/IconButton";
import FeaturedSourcesPanel from "../../../components/aside/FeaturedSourcesPanel";
import { communityVoices } from "../../../shared/data/explore";
import { getInitials } from "../../../shared/utils/trends";
import { LIMITS } from "../../../shared/config/constants";
import {
  getProfileByHandle,
} from "../../../shared/data/profiles";
import useParallelAsideScroll from "../../../shared/utils/useParallelAsideScroll";
import { useScrollRestore } from "../../../shared/hooks/useScrollRestore";
import useProfileNavigation from "../../../shared/hooks/useProfileNavigation";
import useRememberState from "../../../shared/hooks/useRememberState";
import useDetailSelection from "../../../shared/hooks/useDetailSelection";
import { usePostInteraction } from "../../../shared/contexts/PostInteractionContext";
import { useAppShell } from "../../../shared/contexts/AppShellContext";
import { SidebarActionsProvider } from "../../../shared/contexts/SidebarActionsContext";
import { useViewStateScope } from "../../../shared/contexts/ViewStateScopeContext";
import { useExploreSearchContext } from "../../../shared/contexts/ExploreSearchContext";
import { PostProfileProvider } from "../../../shared/contexts/PostProfileContext";
import useQueryHydration from "../../../shared/hooks/useQueryHydration";
import useViewNavigationActions from "../../../shared/hooks/useViewNavigationActions";
import usePersistOnUnmount from "../../../shared/hooks/usePersistOnUnmount";

const COMMAND_TOKEN_REGEX = /(\\[^\s]+)/g;

const buildSearchSegments = (value = "") =>
  value
    .split(COMMAND_TOKEN_REGEX)
    .filter(Boolean)
    .map((segment) => ({
      text: segment,
      isCommand: segment.startsWith("\\"),
    }));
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
  const { registerInteractionHandlers } = usePostInteraction();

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
  const searchSegments = useMemo(
    () => buildSearchSegments(searchValue),
    [searchValue]
  );
  const hasCommandTokens = searchSegments.some((segment) => segment.isCommand);

  useParallelAsideScroll({ asideRef, scrollContainerRef: contentRegionRef });

  // Recupera el bloque de datos ficticios asociado a la pestaña actual.
  const activeResultSet = useMemo(
    () => {
      const dataset = searchResultDataset[activeTab] ?? searchResultDataset.top;
      const limitedPosts = (dataset.posts ?? []).slice(0, LIMITS.searchResultsMaxPosts);

      return {
        ...dataset,
        posts: limitedPosts,
      };
    },
    [activeTab]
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
      Object.values(searchResultDataset)
        .flatMap((set) => set.posts ?? [])
        .find((post) => post.id === selectedPostId) ?? null
    );
  }, [activeResultSet, selectedPostId]);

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

  useEffect(() => {
    rememberSearchState();
  }, [rememberSearchState]);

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
    const stillExists = Object.values(searchResultDataset).some((set) =>
      (set.posts ?? []).some((post) => post.id === selectedPostId)
    );

    if (!stillExists) {
      setSelectedPostId(null);
    }
  }, [activeTab, selectedPostId, setSelectedPostId]);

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
    openDetail(post.id, options);
  }, [openDetail, rememberSearchState]);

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
      <div className={`${layoutStyles.page} ${exploreStyles.explorePage}`}>
      <div className={`${layoutStyles.layout} ${exploreStyles.exploreLayout}`}>
        <NavigationSidebar
          className={layoutStyles.sidebarRail}
        />

        <div
          ref={contentRegionRef}
          className={`${layoutStyles.contentRegion} ${threeColumnStyles.threeColumnLayout} ${exploreStyles.contentArea}`.trim()}
        >
          <div className={threeColumnStyles.threeColumnMain}>
            <section
              className={`${exploreStyles.exploreFeed} ${styles.searchResults}`.trim()}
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
        <form
          className={`${exploreStyles.searchRow} ${styles.searchHeader}`.trim()}
          onSubmit={handleSubmit}
        >
          <IconButton
            className={styles.backButton}
            icon="fa-solid fa-arrow-left"
            label="Volver a la vista anterior"
            onClick={onBack}
          />
          <button
            type="button"
            className={exploreStyles.filterButton}
            aria-label="Abrir filtros de búsqueda"
          >
            <i className="fa-solid fa-sliders" aria-hidden="true"></i>
          </button>
          <label className={exploreStyles.search}>
            <i className="fa-solid fa-magnifying-glass" aria-hidden="true"></i>
            <div className={exploreStyles.searchField}>
              {hasCommandTokens ? (
                <span className={exploreStyles.searchValueOverlay} aria-hidden="true">
                  {searchSegments.map((segment, index) => (
                    <span
                      key={`${segment.text}-${index}`}
                      className={
                        segment.isCommand ? exploreStyles.searchCommandToken : undefined
                      }
                    >
                      {segment.text}
                    </span>
                  ))}
                </span>
              ) : null}
              <input
                type="search"
                placeholder="Buscar noticias"
                aria-label="Buscar noticias"
                value={searchValue}
                maxLength={LIMITS.searchMaxLength}
                onChange={(event) => onSearchValueChange?.(event.target.value)}
                className={`${exploreStyles.searchInput} ${
                  hasCommandTokens ? exploreStyles.searchInputCommandMode : ""
                }`.trim()}
              />
            </div>
          </label>
        </form>
      </div>

      <div className={styles.resultsBody}>
        <header className={styles.resultsHeader}>
          <div className={styles.resultsHeadline}>
            <h1 className={styles.resultsTitle}>Resultados</h1>
            <p className={styles.queryLabel}>
              Mostrando coincidencias para{" "}
              <strong>{submittedQuery || "tu búsqueda"}</strong>
            </p>
          </div>

          <TabsNav
            ariaLabel="Filtrar resultados"
            className={styles.resultsNav}
            tabs={searchResultTabs}
            activeTab={activeTab}
            onTabChange={(tabId) => handleTabChange(tabId)}
          />
        </header>

        {activeTab === "top" && activeResultSet.people.length > 0 ? (
          <section aria-label="Personas relacionadas">
            <h2 className={styles.sectionTitle}>Personas</h2>
            <ul className={styles.peopleList}>
              {activeResultSet.people.map((person) => (
                <li key={person.id}>
                  <article className={styles.personCard}>
                    <button
                      type="button"
                      className={styles.personProfileButton}
                      onClick={() => {
                        const fallbackProfile = {
                          displayName: person.name,
                          handle: person.handle,
                          initials: getInitials(person.name),
                        };
                        const resolvedProfile = getProfileByHandle(
                          person.handle,
                          fallbackProfile
                        );
                        handleProfileOpen(resolvedProfile ?? fallbackProfile);
                      }}
                      aria-label={`Abrir perfil de ${person.name}`}
                    >
                      <span className={styles.personAvatar} aria-hidden="true">
                        {getInitials(person.name)}
                      </span>
                      <div className={styles.personInfo}>
                        <span className={styles.personName}>{person.name}</span>
                        <span className={styles.personHandle}>
                          {person.handle}
                        </span>
                        <p className={styles.personBio}>{person.bio}</p>
                      </div>
                    </button>
                    <button type="button" className={styles.followButton}>
                      Seguir
                    </button>
                  </article>
                </li>
              ))}
            </ul>
          </section>
        ) : null}

        {activeResultSet.posts.length > 0 ? (
          <section aria-label="Publicaciones relacionadas">
            <h2 className={styles.sectionTitle}>Publicaciones</h2>
            <FeedItemList
              type={FEED_ITEM_TYPE.post}
              items={activeResultSet.posts}
              showEmptyState={false}
              onOpenDiscussion={handleOpenDiscussionShortcut}
              onEditPost={handleEditPost}
            />
          </section>
        ) : null}

        {activeTab === "personas" && activeResultSet.people.length > 0 ? (
          <section aria-label="Perfiles encontrados">
            <h2 className={styles.sectionTitle}>Personas</h2>
            <ul className={styles.peopleList}>
              {activeResultSet.people.map((person) => (
                <li key={person.id}>
                  <article className={styles.personCard}>
                    <button
                      type="button"
                      className={styles.personProfileButton}
                      onClick={() =>
                        handleProfileOpen({
                          displayName: person.name,
                          handle: person.handle,
                          initials: getInitials(person.name),
                        })
                      }
                      aria-label={`Abrir perfil de ${person.name}`}
                    >
                      <span className={styles.personAvatar} aria-hidden="true">
                        {getInitials(person.name)}
                      </span>
                      <div className={styles.personInfo}>
                        <span className={styles.personName}>{person.name}</span>
                        <span className={styles.personHandle}>
                          {person.handle}
                        </span>
                        <p className={styles.personBio}>{person.bio}</p>
                      </div>
                    </button>
                    <button type="button" className={styles.followButton}>
                      Seguir
                    </button>
                  </article>
                </li>
              ))}
            </ul>
          </section>
        ) : null}

        {activeResultSet.posts.length === 0 && activeResultSet.people.length === 0 ? (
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
            className={`${threeColumnStyles.threeColumnAside} ${exploreStyles.rightRail}`.trim()}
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
