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
import { LISTS_OVERVIEW } from "./Listas.data";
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
    const previewPost = list.posts?.[0];

    return (
      <article className={styles.listCard}>
        <div className={styles.listCardHeader}>
          <div>
            <h3 className={styles.listCardTitle}>{list.name}</h3>
            <div className={styles.listMeta}>
              <span>
                {list.createdBy?.isCurrentUser
                  ? list.visibility === "public"
                    ? "Pública"
                    : "Privada"
                  : list.createdBy?.displayName}
              </span>
              <span aria-hidden="true">•</span>
              <span>{`${list.posts?.length ?? 0} posts guardados`}</span>
              <span
                className={`${styles.pill} ${
                  list.visibility === "public" ? styles.pillPublic : styles.pillPrivate
                }`.trim()}
              >
                {list.visibility === "public" ? "Pública" : "Privada"}
              </span>
            </div>
          </div>
        </div>
        <p className={styles.listsDescription}>{list.description}</p>
        {previewPost ? (
          <button
            type="button"
            className={styles.listPreviewButton}
            onClick={() => handleOpenList(list.id)}
            aria-label={`Abrir la lista ${list.name}`}
          >
            <h4 className={styles.previewTitle}>{previewPost.displayName}</h4>
            <p className={styles.previewExcerpt}>{previewPost.text}</p>
            <div className={styles.previewTags} aria-hidden="true">
              {(previewPost.tags ?? []).slice(0, 3).map((tag) => (
                <span key={tag} className={styles.previewTag}>
                  #{tag}
                </span>
              ))}
            </div>
          </button>
        ) : null}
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
              <div className={styles.listsHeader}>
                <div>
                  <h1 className={styles.listsTitle}>Listas</h1>
                  <p className={styles.listsDescription}>
                    Agrupa publicaciones para revisarlas cuando quieras. Todas las listas
                    pueden editarse en cualquier momento.
                  </p>
                </div>
                <div className={styles.detailActions}>
                  <button type="button" className={`${styles.detailButton} secondary`.trim()}>
                    Administrar privacidad
                  </button>
                  <button type="button" className={styles.detailButton}>
                    Crear nueva lista
                  </button>
                </div>
              </div>

              <div className={styles.listsScrollArea} ref={scrollContainerRef}>
                {selectedPost ? (
                  <PostDetailPanel
                    post={selectedPost}
                    onBack={handleClosePostDetail}
                    backButtonAriaLabel="Volver a la lista"
                    postComponentProps={{ onOpenProfile }}
                  />
                ) : activeList ? (
                  <div className={styles.listPosts}>
                    <button
                      type="button"
                      className={styles.backButton}
                      onClick={handleBackToOverview}
                    >
                      <i className="fa-solid fa-arrow-left" aria-hidden="true"></i>
                      Volver a listas
                    </button>

                    <header className={styles.listDetailHeader}>
                      <div className={styles.detailTopRow}>
                        <div className={styles.detailTitle}>
                          {activeList.name}
                          <span
                            className={`${styles.pill} ${
                              activeList.visibility === "public"
                                ? styles.pillPublic
                                : styles.pillPrivate
                            }`.trim()}
                          >
                            {activeList.visibility === "public" ? "Pública" : "Privada"}
                          </span>
                        </div>

                        <div className={styles.detailActions}>
                          <button type="button" className={`${styles.detailButton} secondary`.trim()}>
                            Editar detalles
                          </button>
                          <button type="button" className={styles.detailButton}>
                            Añadir post
                          </button>
                        </div>
                      </div>

                      <div className={styles.detailMetaRow}>
                        <span>
                          Creada por {activeList.createdBy?.displayName ?? "Cuenta desconocida"}
                        </span>
                        <span aria-hidden="true">•</span>
                        <span>{`${activeList.posts?.length ?? 0} posts guardados`}</span>
                      </div>

                      {activeList.description ? (
                        <p className={styles.detailDescription}>{activeList.description}</p>
                      ) : null}
                    </header>

                    <div className={styles.listPosts}>
                      {activeList.posts?.map((post) => (
                        <Post
                          key={post.id}
                          post={post}
                          onSelect={handleSelectPost}
                          onOpenProfile={onOpenProfile}
                        />
                      ))}
                    </div>
                  </div>
                ) : (
                  <div className={styles.listsGrid}>
                    {LISTS_OVERVIEW.map((list) => (
                      <div key={list.id}>{renderListPreview(list)}</div>
                    ))}
                  </div>
                )}
              </div>
            </section>
          </div>

          <aside className={`${threeColumnStyles.threeColumnAside} ${styles.asideRail}`.trim()}>
            <div className={styles.asideCard}>
              <AsideSearch
                activeSection={activeSection}
                onSubmit={onSubmitGlobalSearch}
                originView="lists"
                onRememberState={() => rememberSnapshot()}
              />
            </div>
            <div className={styles.asideCard}>
              <TrendPanel
                title="Tendencias para ti"
                trends={topExploreTrends}
                view="lists"
                onRememberState={() => rememberSnapshot()}
              />
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}

