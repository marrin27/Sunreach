import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";

import layoutStyles from "../../shared/styles/AppLayout.module.css";
import threeColumnStyles from "../../shared/styles/ThreeColumnLayout.module.css";
import styles from "./Listas.module.css";
import { NavigationSidebar } from "../../components/NavigationSidebar";
import { Post } from "../../components/Post";
import { PostDetailPanel } from "../../components/PostDetailPanel";
import AsideSearch from "../../components/AsideSearch";
import { TrendPanel } from "../../components/TrendPanel";
import FeaturedSourcesPanel from "../../components/FeaturedSourcesPanel";
import IconButton from "../../components/IconButton";
import { LISTS_FEATURED_SOURCES, LISTS_OVERVIEW } from "./Listas.data";
import { getExploreParaTiTopTrends } from "../../shared/data/explore";

function buildListsIndex(lists = []) {
  return lists.reduce((map, list) => {
    map.set(list.id, list);
    return map;
  }, new Map());
}

/**
 * Vista dedicada a la gestión de listas de lectura. Permite consultar todas las
 * listas disponibles y abrir cada una de ellas con el mismo diseño de
 * publicaciones y detalle usado en el resto de interfaces.
 */
export default function ListasPage({
  activeSection,
  onNavigateSection,
  onLogout,
  onRequestAddNews,
  onOpenProfile,
  onRememberState,
  initialScrollTop = 0,
  initialActiveListId = null,
  initialSelectedPostId = null,
  isProfileNavActive = false,
  onSubmitGlobalSearch,
}) {
  const scrollContainerRef = useRef(null);
  const latestScrollTopRef = useRef(initialScrollTop ?? 0);
  const listsById = useMemo(() => buildListsIndex(LISTS_OVERVIEW), []);
  const [activeListId, setActiveListId] = useState(initialActiveListId);
  const [selectedPostId, setSelectedPostId] = useState(initialSelectedPostId);
  const topExploreTrends = useMemo(() => getExploreParaTiTopTrends(), []);
  const featuredSources = useMemo(() => LISTS_FEATURED_SOURCES, []);

  const activeList = activeListId ? listsById.get(activeListId) : null;
  const selectedPost =
    activeList?.posts?.find((post) => post.id === selectedPostId) ?? null;

  useLayoutEffect(() => {
    const node = scrollContainerRef.current;
    if (!node) return undefined;

    const targetScrollTop = initialScrollTop ?? 0;
    const currentScrollTop = node.scrollTop ?? 0;

    if (Math.abs(currentScrollTop - targetScrollTop) <= 1) {
      latestScrollTopRef.current = currentScrollTop;
      return undefined;
    }

    const previousBehavior = node.style.scrollBehavior;
    node.style.scrollBehavior = "auto";
    node.scrollTop = targetScrollTop;
    node.style.scrollBehavior = previousBehavior;
    latestScrollTopRef.current = node.scrollTop ?? targetScrollTop;

    return undefined;
  }, [initialScrollTop]);

  useEffect(() => {
    const node = scrollContainerRef.current;
    if (!node) return undefined;

    const handleScroll = () => {
      latestScrollTopRef.current = node.scrollTop ?? 0;
    };

    node.addEventListener("scroll", handleScroll, { passive: true });
    latestScrollTopRef.current = node.scrollTop ?? initialScrollTop ?? 0;

    return () => node.removeEventListener("scroll", handleScroll);
  }, [initialScrollTop]);

  const rememberSnapshot = useCallback(
    (overrides = {}) => {
      const node = scrollContainerRef.current;
      const snapshot = {
        scrollTop: node?.scrollTop ?? latestScrollTopRef.current ?? 0,
        activeListId,
        selectedPostId,
        ...overrides,
      };

      if (typeof onRememberState === "function") {
        onRememberState(snapshot);
      }
      return snapshot;
    },
    [activeListId, onRememberState, selectedPostId]
  );

  useEffect(() => {
    rememberSnapshot();
  }, [activeListId, rememberSnapshot, selectedPostId]);

  useEffect(() => {
    return () => {
      rememberSnapshot();
    };
  }, [rememberSnapshot]);

  const handleNavigate = (section) => {
    rememberSnapshot();
    onNavigateSection?.(section);
  };

  const handleLogout = () => {
    rememberSnapshot();
    onLogout?.();
  };

  const handleAddNews = () => {
    rememberSnapshot();
    onRequestAddNews?.({ originView: "lists", stateSnapshot: rememberSnapshot() });
  };

  const handleOpenList = (listId) => {
    setActiveListId(listId);
    setSelectedPostId(null);
    const node = scrollContainerRef.current;
    if (node) {
      node.scrollTop = 0;
    }
    rememberSnapshot({ activeListId: listId, selectedPostId: null, scrollTop: 0 });
  };

  const handleBackToOverview = () => {
    setActiveListId(null);
    setSelectedPostId(null);
    rememberSnapshot({ activeListId: null, selectedPostId: null });
  };

  const handleSelectPost = (post) => {
    if (!post) return;
    setSelectedPostId(post.id);
    rememberSnapshot({ selectedPostId: post.id });
  };

  const handleClosePostDetail = () => {
    setSelectedPostId(null);
    rememberSnapshot({ selectedPostId: null });
  };

  const renderListPreview = (list) => {
    const previewPost = list.posts?.[0] ?? null;
    const isOwnList = Boolean(list.createdBy?.isCurrentUser);
    const ownerLabel = isOwnList
      ? list.visibility === "public"
        ? "Lista pública"
        : "Lista privada"
      : list.createdBy?.displayName ?? "Autor desconocido";
    const postCountLabel = `${list.posts?.length ?? 0} posts guardados`;

    return (
      <article key={list.id} className={styles.listEntry}>
        <button
          type="button"
          className={styles.listEntryButton}
          onClick={() => handleOpenList(list.id)}
          aria-label={`Abrir la lista ${list.name}`}
        >
          <header className={styles.listInfo}>
            <h3 className={styles.listTitle}>{list.name}</h3>
            <div className={styles.listMeta}>
              <span>{ownerLabel}</span>
              <span aria-hidden="true">•</span>
              <span>{postCountLabel}</span>
            </div>
          </header>

          <div className={styles.listPreviewCard}>
            {previewPost ? (
              <>
                <div className={styles.previewHeadline}>
                  <span className={styles.previewSource}>{previewPost.displayName}</span>
                  <span className={styles.previewHandle}>{previewPost.handle}</span>
                </div>
                <p className={styles.previewExcerpt}>{previewPost.text}</p>
                <span className={styles.previewHint}>Ver lista completa</span>
              </>
            ) : (
              <span className={styles.previewEmpty}>Aún no hay publicaciones guardadas</span>
            )}
          </div>
        </button>
      </article>
    );
  };

  return (
    <div className={`${layoutStyles.page} ${styles.listsPage}`}>
      <div className={`${layoutStyles.layout} ${styles.listsLayout}`}>
        <NavigationSidebar
          className={layoutStyles.sidebarRail}
          activeSection={activeSection}
          isProfileNavActive={isProfileNavActive}
          onNavigate={handleNavigate}
          onAddNews={handleAddNews}
          onLogout={handleLogout}
        />

        <div
          className={`${layoutStyles.contentRegion} ${threeColumnStyles.threeColumnLayout} ${styles.contentArea}`.trim()}
        >
          <div className={threeColumnStyles.threeColumnMain}>
            <section className={styles.listsMain} aria-label="Listas guardadas">
              <div className={styles.listsPanel}>
                <div className={styles.listsScrollArea} ref={scrollContainerRef}>
                  {selectedPost ? (
                    <PostDetailPanel
                      className={styles.postDetailPanel}
                      post={selectedPost}
                      onBack={handleClosePostDetail}
                      backButtonAriaLabel="Volver a la lista"
                      postComponentProps={{ onOpenProfile }}
                    />
                  ) : activeList ? (
                    <section
                      className={styles.detailMain}
                      aria-label={`Detalle de ${activeList.name}`}
                    >
                      <header className={styles.detailHeader}>
                        <IconButton
                          className={styles.backButton}
                          icon="fa-solid fa-arrow-left"
                          label="Volver a tus listas"
                          onClick={handleBackToOverview}
                        />
                        <div className={styles.headerContent}>
                          <h1 className={styles.detailTitle}>{activeList.name}</h1>
                          <p className={styles.detailMeta}>
                            {`Creada por ${
                              activeList.createdBy?.displayName ?? "Cuenta desconocida"
                            } • ${activeList.posts?.length ?? 0} posts guardados`}
                            {activeList.createdBy?.isCurrentUser
                              ? ` • ${
                                  activeList.visibility === "public"
                                    ? "Lista pública"
                                    : "Lista privada"
                                }`
                              : ""}
                          </p>
                        </div>
                      </header>

                      <div className={styles.detailBody}>
                        {activeList.description ? (
                          <p>{activeList.description}</p>
                        ) : (
                          <p className={styles.detailBodyFallback}>
                            Esta lista todavía no tiene descripción.
                          </p>
                        )}
                      </div>

                      {activeList.posts?.length ? (
                        <section
                          className={styles.detailPosts}
                          aria-label={`Publicaciones guardadas en ${activeList.name}`}
                        >
                          <header className={styles.postsHeader}>
                            <h2 className={styles.postsTitle}>Publicaciones guardadas</h2>
                            <p className={styles.postsHelper}>
                              Revisa y abre cualquier noticia para ver su detalle.
                            </p>
                          </header>

                          <div className={styles.postsBody}>
                            <div className={styles.postsList}>
                              {activeList.posts.map((post) => (
                                <Post
                                  key={post.id}
                                  post={post}
                                  onSelect={handleSelectPost}
                                  onOpenProfile={onOpenProfile}
                                />
                              ))}
                            </div>
                          </div>
                        </section>
                      ) : (
                        <p className={styles.emptyListMessage}>
                          Aún no has guardado publicaciones en esta lista.
                        </p>
                      )}
                    </section>
                  ) : (
                    <div className={styles.listsGrid}>
                      {LISTS_OVERVIEW.map((list) => renderListPreview(list))}
                    </div>
                  )}
                </div>
              </div>
            </section>
          </div>

          <aside className={`${threeColumnStyles.threeColumnAside} ${styles.asideRail}`.trim()}>
            <AsideSearch
              className={styles.asideSearch}
              activeSection={activeSection}
              onSubmit={onSubmitGlobalSearch}
              originView="lists"
              onRememberState={() => rememberSnapshot()}
            />
            <TrendPanel
              title="Tendencias para ti"
              trends={topExploreTrends}
              view="lists"
              onRememberState={() => rememberSnapshot()}
            />
            <FeaturedSourcesPanel
              title="Fuentes que alimentan tus listas"
              titleId="lists-featured-sources"
              items={featuredSources}
              headerActionLabel="Ir a 'Ver más tarde'"
              headerActionIcon="fa-solid fa-list-check"
              onHeaderAction={() => handleOpenList("ver-mas-tarde")}
              onItemClick={onOpenProfile}
            />
          </aside>
        </div>
      </div>
    </div>
  );
}

