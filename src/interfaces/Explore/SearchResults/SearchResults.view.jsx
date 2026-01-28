import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";

import exploreStyles from "../Explore.module.css";
import layoutStyles from "../../../shared/styles/AppLayout.module.css";
import threeColumnStyles from "../../../shared/styles/ThreeColumnLayout.module.css";
import styles from "./SearchResults.module.css";
import { searchResultDataset, searchResultTabs } from "./SearchResults.data";
import { PostList } from "../../../components/PostList";
import { PostDetailPanel } from "../../../components/PostDetailPanel";
import { NavigationSidebar } from "../../../components/NavigationSidebar";
import { TabsNav } from "../../../components/TabsNav";
import IconButton from "../../../components/IconButton";
import FeaturedSourcesPanel from "../../../components/FeaturedSourcesPanel";
import { communityVoices } from "../../../shared/data/explore";
import { getInitials } from "../../../shared/utils/trends";
import { LIMITS } from "../../../shared/config/constants";
import {
  CURRENT_PROFILE_HANDLE,
  getProfileByHandle,
} from "../../../shared/data/profiles";
import useParallelAsideScroll from "../../../shared/utils/useParallelAsideScroll";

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
export default function SearchResultsView({
  activeSection,
  searchValue,
  submittedQuery,
  initialActiveTab = "top",
  initialScrollTop = 0,
  initialSelectedPostId = null,
  initialSearchQuery = "",
  onRememberState,
  onSearchValueChange,
  onSubmitSearch,
  onBack,
  onNavigateSection,
  onLogout,
  onRequestAddNews,
  onOpenProfile,
}) {
  // Controla qué pestaña de resultados está activa (Top, Recientes o Personas).
  const [activeTab, setActiveTab] = useState(initialActiveTab);
  // Referencia al contenedor desplazable para recordar la posición actual del listado.
  const resultsScrollRef = useRef(null);
  const contentRegionRef = useRef(null);
  const asideRef = useRef(null);
  const latestScrollTopRef = useRef(initialScrollTop ?? 0);
  // Identificador de la publicación que se está consultando en detalle.
  const [selectedPostId, setSelectedPostId] = useState(initialSelectedPostId);
  const [detailConversationMode, setDetailConversationMode] = useState("comentarios");
  const restoredQueryRef = useRef(initialSearchQuery || null);
  const initialStateAppliedRef = useRef(false);
  const didRememberRef = useRef(false);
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
    if (!initialStateAppliedRef.current && restoredQueryRef.current === submittedQuery) {
      initialStateAppliedRef.current = true;
      restoredQueryRef.current = null;
      return;
    }

    setActiveTab("top");
    setSelectedPostId(null);
  }, [submittedQuery]);

  useEffect(() => {
    if (initialStateAppliedRef.current) {
      return;
    }

    setActiveTab(initialActiveTab);
    setSelectedPostId(initialSelectedPostId);
    latestScrollTopRef.current = initialScrollTop ?? 0;
    initialStateAppliedRef.current = true;
  }, [initialActiveTab, initialScrollTop, initialSelectedPostId]);

  const rememberSearchState = useCallback(
    (overrides = {}, options = {}) => {
      const node = resultsScrollRef.current;
      const currentScrollTop = node?.scrollTop ?? latestScrollTopRef.current ?? 0;
      const snapshot = {
        activeTab,
        scrollTop: currentScrollTop,
        selectedPostId,
        searchQuery: submittedQuery,
        ...overrides,
      };

      latestScrollTopRef.current = currentScrollTop;
      if (options.markRemembered) {
        didRememberRef.current = true;
      }
      onRememberState?.(snapshot);
      return snapshot;
    },
    [activeTab, onRememberState, selectedPostId, submittedQuery]
  );

  useEffect(() => {
    rememberSearchState();
  }, [rememberSearchState]);

  useEffect(() => {
    return () => {
      if (didRememberRef.current) {
        return;
      }

      rememberSearchState();
    };
  }, [rememberSearchState]);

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
  }, [selectedPostId, activeTab]);

  useEffect(() => {
    if (selectedPost) {
      return undefined;
    }

    const node = resultsScrollRef.current;
    if (!node) {
      return undefined;
    }

    // Guardamos la posición de scroll visible para restaurarla tras cerrar el detalle.
    const handleScroll = () => {
      latestScrollTopRef.current = node.scrollTop;
    };

    node.addEventListener("scroll", handleScroll, { passive: true });
    latestScrollTopRef.current = node.scrollTop;

    return () => {
      node.removeEventListener("scroll", handleScroll);
    };
  }, [selectedPost]);

  useLayoutEffect(() => {
    if (selectedPost) {
      return undefined;
    }

    const node = resultsScrollRef.current;
    if (!node) {
      return undefined;
    }

    const targetScrollTop = latestScrollTopRef.current ?? 0;
    const currentScrollTop = node.scrollTop ?? 0;

    if (Math.abs(currentScrollTop - targetScrollTop) <= 1) {
      return undefined;
    }

    // Reaplicar el scroll en un efecto de layout evita saltos al volver del detalle.
    const previousBehavior = node.style.scrollBehavior;
    node.style.scrollBehavior = "auto";
    node.scrollTop = targetScrollTop;
    node.style.scrollBehavior = previousBehavior;

    return undefined;
  }, [selectedPost]);

  const handleSubmit = (event) => {
    event.preventDefault();
    onSubmitSearch?.();
  };

  const handleTabChange = (tabId) => {
    setActiveTab(tabId);
  };

  const handleProfileOpen = useCallback(
    (profileData) => {
      if (typeof onOpenProfile !== "function" || !profileData) {
        return;
      }

      const snapshot = rememberSearchState();
      didRememberRef.current = true;
      onOpenProfile(profileData, {
        originView: "explore-search",
        originSection: "Explorar",
        stateSnapshot: snapshot,
        searchQuery: submittedQuery,
      });
    },
    [onOpenProfile, rememberSearchState, submittedQuery]
  );

  const handleNavigate = (label) => {
    if (label === "Perfil") {
      const currentProfile = getProfileByHandle(CURRENT_PROFILE_HANDLE);
      handleProfileOpen(currentProfile);
      return;
    }

    rememberSearchState();
    didRememberRef.current = true;
    onNavigateSection?.(label);
  };

  const handleLogout = () => {
    onLogout?.();
  };

  const handleAddNews = () => {
    const snapshot = rememberSearchState();
    didRememberRef.current = true;
    onRequestAddNews?.({
      originView: "explore",
      originSection: "Explorar",
      stateSnapshot: snapshot,
      searchQuery: submittedQuery,
    });
  };

  const handleSelectPost = (post) => {
    if (!post) {
      return;
    }

    // Congelamos la posición actual antes de mostrar el panel de detalle.
    rememberSearchState();
    setSelectedPostId(post.id);
    setDetailConversationMode("comentarios");
  };

  const handleOpenDiscussionShortcut = (post) => {
    if (!post) {
      return;
    }

    rememberSearchState();
    setSelectedPostId(post.id);
    setDetailConversationMode("discursion");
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
    setSelectedPostId(null);
    setDetailConversationMode("comentarios");
  };

  const resultsScrollClassName = [styles.resultsScrollArea];
  if (selectedPost) {
    resultsScrollClassName.push(styles.resultsScrollLocked);
  }

  return (
    <div className={`${layoutStyles.page} ${exploreStyles.explorePage}`}>
      <div className={`${layoutStyles.layout} ${exploreStyles.exploreLayout}`}>
        <NavigationSidebar
          className={layoutStyles.sidebarRail}
          activeSection={activeSection}
          onNavigate={handleNavigate}
          onAddNews={handleAddNews}
          onLogout={handleLogout}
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
      onOpenProfile={handleProfileOpen}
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
            <PostList
              posts={activeResultSet.posts}
              showEmptyState={false}
              onSelect={handleSelectPost}
              onOpenDiscussion={handleOpenDiscussionShortcut}
              onEditPost={handleEditPost}
              onOpenProfile={handleProfileOpen}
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
            aria-label="Comunidad"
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
  );
}
