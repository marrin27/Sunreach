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
import { PostDetailPanel } from "../../components/PostDetailPanel";
import AsideSearch from "../../components/AsideSearch";
import { TrendPanel } from "../../components/TrendPanel";
import FeaturedSourcesPanel from "../../components/FeaturedSourcesPanel";
import { LISTS_FEATURED_SOURCES, LISTS_OVERVIEW } from "./Listas.data";
import { getExploreParaTiTopTrends } from "../../shared/data/explore";
import IconButton from "../../components/IconButton";
import ListDetail from "./ListDetail";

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
  const [openMenuForListId, setOpenMenuForListId] = useState(null);
  const [confirmingRemovalFor, setConfirmingRemovalFor] = useState(null);
  const [removedListIds, setRemovedListIds] = useState([]);
  const topExploreTrends = useMemo(() => getExploreParaTiTopTrends(), []);
  const featuredSources = useMemo(() => LISTS_FEATURED_SOURCES, []);
  const visibleLists = useMemo(() => {
    return LISTS_OVERVIEW.filter((list) => !removedListIds.includes(list.id));
  }, [removedListIds]);

  const activeList = activeListId ? listsById.get(activeListId) : null;
  const selectedPost =
    activeList?.posts?.find((post) => post.id === selectedPostId) ?? null;
  const canAddNewsToList = useCallback((list) => {
    if (!list) return false;
    return list.id === "ver-mas-tarde" || Boolean(list.createdBy?.isCurrentUser);
  }, []);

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

  const handleToggleMenuForList = (listId) => {
    setOpenMenuForListId((previous) => (previous === listId ? null : listId));
  };

  const handleCloseMenus = useCallback(() => {
    setOpenMenuForListId(null);
  }, []);

  const handleRequestRemoveList = (list) => {
    if (!list) return;
    setConfirmingRemovalFor(list);
    handleCloseMenus();
  };

  const handleConfirmRemoveList = () => {
    if (!confirmingRemovalFor) return;

    setRemovedListIds((previous) => {
      if (previous.includes(confirmingRemovalFor.id)) return previous;
      return [...previous, confirmingRemovalFor.id];
    });

    if (activeListId === confirmingRemovalFor.id) {
      handleBackToOverview();
    }

    setConfirmingRemovalFor(null);
  };

  const handleCancelRemoveList = () => {
    setConfirmingRemovalFor(null);
  };

  const handleRequestAddNewsForList = (list) => {
    if (!canAddNewsToList(list)) return;
    handleCloseMenus();
  };

  useEffect(() => {
    if (!openMenuForListId) return undefined;

    const handleDocumentClick = (event) => {
      const menuZone = event.target.closest('[data-list-menu-zone="true"]');
      if (!menuZone) {
        handleCloseMenus();
      }
    };

    const handleEscape = (event) => {
      if (event.key === "Escape") {
        handleCloseMenus();
      }
    };

    document.addEventListener("mousedown", handleDocumentClick);
    document.addEventListener("keydown", handleEscape);

    return () => {
      document.removeEventListener("mousedown", handleDocumentClick);
      document.removeEventListener("keydown", handleEscape);
    };
  }, [handleCloseMenus, openMenuForListId]);

  useEffect(() => {
    if (!confirmingRemovalFor) return undefined;

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        handleCancelRemoveList();
      }
    };

    document.addEventListener("keydown", handleKeyDown);

    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [confirmingRemovalFor, handleCancelRemoveList]);

  const handleOpenList = (listId) => {
    handleCloseMenus();
    setActiveListId(listId);
    setSelectedPostId(null);
    const node = scrollContainerRef.current;
    if (node) {
      node.scrollTop = 0;
    }
    rememberSnapshot({ activeListId: listId, selectedPostId: null, scrollTop: 0 });
  };

  const handleBackToOverview = () => {
    handleCloseMenus();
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
    const creatorLabel = isOwnList
      ? list.createdBy?.displayName || "Tú"
      : list.createdBy?.displayName || "Autor desconocido";
    const visibilityLabel = list.visibility === "public" ? "Pública" : "Privada";
    const postCountLabel = `${list.posts?.length ?? 0} posts`;
    const metaLabel = [creatorLabel, visibilityLabel, postCountLabel].join(" · ");
    const isMenuOpen = openMenuForListId === list.id;
    const canAddNews = canAddNewsToList(list);

    return (
      <article key={list.id} className={styles.listEntry}>
        <button
          type="button"
          className={styles.listEntryButton}
          onClick={() => handleOpenList(list.id)}
          aria-label={`Abrir la lista ${list.name}`}
        >
          <div className={styles.listEntryContent}>
            <div className={styles.listInfo}>
              <h3 className={styles.listTitle}>{list.name}</h3>
              <p className={styles.listMeta}>{metaLabel}</p>
            </div>
            <div className={styles.previewFrame}>
              {previewPost ? (
                <>
                  <div className={styles.previewHeadline}>
                    <span className={styles.previewSource}>{previewPost.displayName}</span>
                    <span className={styles.previewHandle}>{previewPost.handle}</span>
                  </div>
                  <p className={styles.previewExcerpt}>{previewPost.text}</p>
                  <span className={styles.previewHint}>Abrir lista completa</span>
                </>
              ) : (
                <span className={styles.previewEmpty}>Aún no hay publicaciones guardadas</span>
              )}
            </div>
          </div>
        </button>

        <div className={styles.listEntryActions} data-list-menu-zone="true">
          <IconButton
            className={styles.kebabButton}
            icon="fa-solid fa-ellipsis-vertical"
            label={`Acciones rápidas para ${list.name}`}
            onClick={() => handleToggleMenuForList(list.id)}
            aria-expanded={isMenuOpen}
            aria-haspopup="menu"
          />

          {isMenuOpen ? (
            <div className={styles.listContextMenu} role="menu">
              {canAddNews ? (
                <button
                  type="button"
                  className={styles.menuItem}
                  role="menuitem"
                  onClick={() => handleRequestAddNewsForList(list)}
                >
                  <span className={styles.menuIcon} aria-hidden="true">
                    <i className="fa-solid fa-plus" />
                  </span>
                  Añadir noticia
                </button>
              ) : null}
              <button
                type="button"
                className={styles.menuItem}
                role="menuitem"
                onClick={() => handleRequestRemoveList(list)}
              >
                <span className={styles.menuIcon} aria-hidden="true">
                  <i className="fa-regular fa-trash-can" />
                </span>
                Quitar de tus listas
              </button>
            </div>
          ) : null}
        </div>
      </article>
    );
  };

  const scrollAreaClassName = [
    styles.listsScrollArea,
    !activeList && !selectedPost ? styles.overviewScrollArea : "",
    activeList && !selectedPost ? styles.detailScrollArea : "",
    selectedPost ? styles.postDetailMode : "",
  ]
    .filter(Boolean)
    .join(" ");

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
              <div className={styles.listsColumn}>
                <div className={scrollAreaClassName} ref={scrollContainerRef}>
                  {selectedPost ? (
                    <PostDetailPanel
                      className={styles.postDetailPanel}
                      post={selectedPost}
                      onBack={handleClosePostDetail}
                      backButtonAriaLabel="Volver a la lista"
                      postComponentProps={{ onOpenProfile }}
                    />
                  ) : activeList ? (
                    <ListDetail
                      list={activeList}
                      onBack={handleBackToOverview}
                      onSelectPost={handleSelectPost}
                      onOpenProfile={onOpenProfile}
                      isMenuOpen={openMenuForListId === activeList.id}
                      onToggleMenu={handleToggleMenuForList}
                      onRequestRemove={handleRequestRemoveList}
                      onRequestAddNews={handleRequestAddNewsForList}
                      canAddNews={canAddNewsToList(activeList)}
                    />
                  ) : (
                    <div className={styles.listsOverview}>
                      <div className={styles.listsGrid}>
                        {visibleLists.map((list) => renderListPreview(list))}
                      </div>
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
              title="Tendencias del vecindario"
              titleId="lists-trends-title"
              items={topExploreTrends}
              onAction={() => handleNavigate("Explorar")}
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

      {confirmingRemovalFor ? (
        <div
          className={styles.confirmOverlay}
          role="presentation"
          onClick={handleCancelRemoveList}
        >
          <div
            className={styles.confirmModal}
            role="dialog"
            aria-modal="true"
            aria-labelledby="lists-remove-title"
            aria-describedby="lists-remove-description"
            onClick={(event) => event.stopPropagation()}
          >
            <header className={styles.confirmHeader}>
              <h2 id="lists-remove-title" className={styles.confirmTitle}>
                Quitar lista
              </h2>
              <p id="lists-remove-description" className={styles.confirmMessage}>
                ¿Seguro que quieres quitar "{confirmingRemovalFor.name}" de tus listas guardadas?
              </p>
            </header>
            <div className={styles.confirmActions}>
              <button
                type="button"
                className={styles.confirmSecondaryButton}
                onClick={handleCancelRemoveList}
              >
                Cancelar
              </button>
              <button
                type="button"
                className={styles.confirmPrimaryButton}
                onClick={handleConfirmRemoveList}
              >
                Quitar
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}

