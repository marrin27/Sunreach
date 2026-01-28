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
import ConfirmationDialog from "../../components/ConfirmationDialog";
import { LISTS_FEATURED_SOURCES } from "./Listas.data";
import { getExploreParaTiTopTrends } from "../../shared/data/explore";
import ListDetail from "./ListDetail";
import { LIMITS } from "../../shared/config/constants";
import AddNewsToListView from "./AddNewsToList";
import ListEditorModal from "../../components/ListEditorModal";
import { useFeedback } from "../../shared/contexts/FeedbackContext";
import { useUserLists } from "../../shared/contexts/UserListsContext";
import { getLinkLabel } from "../../shared/utils/links";
import useParallelAsideScroll from "../../shared/utils/useParallelAsideScroll";

function buildListsIndex(lists = []) {
  return lists.reduce((map, list) => {
    const limitedPosts = Array.isArray(list.posts)
      ? list.posts.slice(0, LIMITS.listPostsMaxCount)
      : [];

    map.set(list.id, { ...list, posts: limitedPosts });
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
  const asideRef = useRef(null);
  const latestScrollTopRef = useRef(initialScrollTop ?? 0);
  const pendingScrollTopRef = useRef(initialScrollTop ?? 0);
  const didRestoreScrollRef = useRef(false);
  const didRememberRef = useRef(false);

  useParallelAsideScroll({ asideRef, scrollContainerRef });

  const { lists, createList, updateList, removeList } = useUserLists();
  const { showFeedback } = useFeedback();
  const listsById = useMemo(() => buildListsIndex(lists), [lists]);

  const [activeListId, setActiveListId] = useState(initialActiveListId);
  const [selectedPostId, setSelectedPostId] = useState(initialSelectedPostId);
  const [detailConversationMode, setDetailConversationMode] = useState("comentarios");
  const [listSearchValue, setListSearchValue] = useState("");
  const [isCreatingList, setIsCreatingList] = useState(false);
  const [isBulkDeleteMode, setIsBulkDeleteMode] = useState(false);
  const [selectedListIds, setSelectedListIds] = useState(() => new Set());

  // Detalle de posts cuando estás en "Añadir noticias a lista"
  const [selectedAddNewsPost, setSelectedAddNewsPost] = useState(null);
  const [addNewsConversationMode, setAddNewsConversationMode] = useState("comentarios");

  // Estado del menú contextual
  const [openMenuListId, setOpenMenuListId] = useState(null);

  // Estado del modal de edición
  const [editingList, setEditingList] = useState(null);
  const [editValues, setEditValues] = useState({
    name: "",
    description: "",
    visibility: "public",
  });

  const [addingNewsForList, setAddingNewsForList] = useState(null);

  // Estado del modal de confirmación
  const [deleteConfirmList, setDeleteConfirmList] = useState(null);
  const [removeSavedConfirmList, setRemoveSavedConfirmList] = useState(null);
  const [bulkDeleteConfirmOpen, setBulkDeleteConfirmOpen] = useState(false);

  const topExploreTrends = useMemo(() => getExploreParaTiTopTrends(), []);
  const featuredSources = useMemo(() => LISTS_FEATURED_SOURCES, []);

  const activeList = activeListId ? listsById.get(activeListId) : null;
  const selectedPost =
    activeList?.posts?.find((post) => post.id === selectedPostId) ?? null;
  const filteredLists = useMemo(() => {
    const normalizedQuery = listSearchValue.trim().toLowerCase();
    if (!normalizedQuery) {
      return lists;
    }

    return lists.filter((list) => {
      const name = list.name?.toLowerCase() ?? "";
      const author = list.createdBy?.displayName?.toLowerCase() ?? "";
      return name.includes(normalizedQuery) || author.includes(normalizedQuery);
    });
  }, [listSearchValue, lists]);

  useEffect(() => {
    if (didRestoreScrollRef.current) {
      return;
    }

    const nextScrollTop = Number.isFinite(initialScrollTop) ? initialScrollTop : 0;
    pendingScrollTopRef.current = nextScrollTop;
  }, [initialScrollTop]);

  // Construye un snapshot reutilizable de la posición y permite almacenarlo en la app.
  const rememberSnapshot = useCallback(
    (overrides = {}) => {
      const node = scrollContainerRef.current;
      const currentScrollTop = node?.scrollTop ?? latestScrollTopRef.current ?? 0;
      const snapshot = {
        scrollTop: currentScrollTop,
        activeListId,
        selectedPostId,
        addingNewsForList: addingNewsForList?.id ?? null,
        ...overrides,
      };

      latestScrollTopRef.current = currentScrollTop;
      pendingScrollTopRef.current = currentScrollTop;
      if (typeof onRememberState === "function") {
        onRememberState(snapshot);
      }
      return snapshot;
    },
    [activeListId, addingNewsForList, onRememberState, selectedPostId]
  );

  // Guarda la última posición conocida al desmontar la vista de listas.
  useEffect(() => {
    return () => {
      if (didRememberRef.current) {
        return;
      }

      rememberSnapshot();
    };
  }, [rememberSnapshot]);

  // Observa el desplazamiento mientras no hay ningún detalle abierto.
  useEffect(() => {
    const node = scrollContainerRef.current;
    if (!node) return undefined;

    // Si hay un detalle, no actualizamos la posición almacenada.
    if (selectedPost || selectedAddNewsPost) {
      return undefined;
    }

    const handleScroll = () => {
      const currentScrollTop = node.scrollTop ?? 0;
      latestScrollTopRef.current = currentScrollTop;
      pendingScrollTopRef.current = currentScrollTop;
    };

    node.addEventListener("scroll", handleScroll, { passive: true });
    const currentScrollTop = node.scrollTop ?? latestScrollTopRef.current ?? 0;
    latestScrollTopRef.current = currentScrollTop;
    pendingScrollTopRef.current = currentScrollTop;

    return () => {
      node.removeEventListener("scroll", handleScroll);
    };
  }, [selectedPost, selectedAddNewsPost]);

  // Restaura la posición almacenada cuando vuelve a estar visible la lista o la vista de AddNews.
  useLayoutEffect(() => {
    if (selectedPost || selectedAddNewsPost) {
      didRestoreScrollRef.current = false;
      return undefined;
    }

    const node = scrollContainerRef.current;
    if (!node) {
      return undefined;
    }

    if (didRestoreScrollRef.current) {
      return undefined;
    }

    const targetScrollTop = pendingScrollTopRef.current ?? 0;
    const currentScrollTop = node.scrollTop ?? 0;

    if (Math.abs(currentScrollTop - targetScrollTop) <= 1) {
      latestScrollTopRef.current = currentScrollTop;
      didRestoreScrollRef.current = true;
      return undefined;
    }

    const previousBehavior = node.style.scrollBehavior;
    node.style.scrollBehavior = "auto";
    node.scrollTop = targetScrollTop;
    node.style.scrollBehavior = previousBehavior;
    latestScrollTopRef.current = node.scrollTop ?? targetScrollTop;
    didRestoreScrollRef.current = true;

    return undefined;
  }, [selectedPost, selectedAddNewsPost]);

  const handleNavigate = (section) => {
    rememberSnapshot();
    didRememberRef.current = true;
    onNavigateSection?.(section);
  };

  const handleLogout = () => {
    rememberSnapshot();
    didRememberRef.current = true;
    onLogout?.();
  };

  const handleAddNews = () => {
    rememberSnapshot();
    didRememberRef.current = true;
    onRequestAddNews?.({
      originView: "lists",
      originSection: "Listas",
      stateSnapshot: rememberSnapshot(),
    });
  };

  const handleOpenProfile = useCallback(
    (profileData) => {
      if (!profileData) {
        return;
      }

      const snapshot = rememberSnapshot();
      didRememberRef.current = true;
      onOpenProfile?.(profileData, {
        originView: "lists",
        originSection: "Listas",
        stateSnapshot: snapshot,
      });
    },
    [onOpenProfile, rememberSnapshot]
  );

  const handleOpenList = (listId) => {
    if (isBulkDeleteMode) {
      return;
    }
    setOpenMenuListId(null);
    setActiveListId(listId);
    setSelectedPostId(null);
    setAddingNewsForList(null);
    setSelectedAddNewsPost(null);

    const node = scrollContainerRef.current;
    if (node) {
      node.scrollTop = 0;
    }
    rememberSnapshot({
      activeListId: listId,
      selectedPostId: null,
      addingNewsForList: null,
      scrollTop: 0,
    });
  };

  const handleBackToOverview = () => {
    setOpenMenuListId(null);
    setActiveListId(null);
    setSelectedPostId(null);
    setAddingNewsForList(null);
    setSelectedAddNewsPost(null);
    rememberSnapshot({
      activeListId: null,
      selectedPostId: null,
      addingNewsForList: null,
    });
  };

  const handleSelectPost = (post) => {
    if (!post) return;
    setSelectedPostId(post.id);
    setDetailConversationMode("comentarios");
    rememberSnapshot({ selectedPostId: post.id });
  };

  const handleOpenDiscussionShortcut = (post) => {
    if (!post) return;
    setSelectedPostId(post.id);
    setDetailConversationMode("discursion");
    rememberSnapshot({ selectedPostId: post.id });
  };

  const handleEditPost = (post) => {
    if (!post) {
      return;
    }
    const snapshot = rememberSnapshot();
    didRememberRef.current = true;
    onRequestAddNews?.({
      originView: "lists",
      originSection: "Listas",
      stateSnapshot: snapshot,
      presetPost: post,
    });
  };

  const handleClosePostDetail = () => {
    setSelectedPostId(null);
    setDetailConversationMode("comentarios");
    rememberSnapshot({ selectedPostId: null });
  };

  const handleAddNewsToList = (_list) => {
    setOpenMenuListId(null);
    const target = _list ?? activeList ?? null;
    rememberSnapshot({ addingNewsForList: target?.id ?? null });
    setAddingNewsForList(target);
    setSelectedAddNewsPost(null);
  };

  const handleCloseAddNewsView = () => {
    setAddingNewsForList(null);
    setSelectedAddNewsPost(null);
    rememberSnapshot({ addingNewsForList: null });
  };

  const handleSelectAddNewsPost = (post) => {
    if (!post) return;
    // Igual que en Home: no tocamos scroll, solo cambiamos el contenido del main.
    setSelectedAddNewsPost(post);
    setAddNewsConversationMode("comentarios");
  };

  const handleOpenAddNewsDiscussionShortcut = (post) => {
    if (!post) return;
    setSelectedAddNewsPost(post);
    setAddNewsConversationMode("discursion");
  };

  const handleCloseAddNewsPostDetail = () => {
    setSelectedAddNewsPost(null);
    setAddNewsConversationMode("comentarios");
    // No restauramos scroll: nunca lo cambiamos al entrar en el detalle.
  };

  const renderListPreview = (list) => {
    const previewPost = list.posts?.[0] ?? null;
    const previewText = previewPost?.text ?? "";
    const previewLineClamp = Math.min(
      14,
      Math.max(3, Math.ceil(previewText.length / 70))
    );
    const canShowMediaPreview = Boolean(
      (previewPost?.media || previewPost?.video || previewPost?.links?.length) &&
        previewText.length < 650
    );
    const isOwnList = Boolean(list.createdBy?.isCurrentUser);
    const creatorLabel = isOwnList
      ? ` ${list.createdBy?.handle} (Tú) ` || "Tú"
      : list.createdBy?.handle || "Autor desconocido";
    const visibilityLabel = list.visibility === "public" ? "Pública" : "Privada";
    const postCountLabel = `${list.posts?.length ?? 0} noticias`;
    const metaLabel = [creatorLabel, visibilityLabel, postCountLabel].join(" · ");
    const isWatchLater = list.id === "ver-mas-tarde";
    const canEdit = isOwnList || isWatchLater;
    const canDelete = isOwnList && !isWatchLater;
    const canRemoveSaved = !isOwnList && !isWatchLater;
    const canAddNews = isOwnList || isWatchLater;

    return (
      <article key={list.id} className={styles.listEntry}>
        <button
          type="button"
          className={styles.listEntryButton}
          onClick={() => handleOpenList(list.id)}
          aria-label={`Abrir la lista ${list.name}`}
        >
          <div className={styles.listEntryContent}>
            <div className={styles.listHeader}>
              <div className={styles.listInfo}>
                <h3 className={styles.listTitle}>{list.name}</h3>
                <p className={styles.listMeta}>{metaLabel}</p>
              </div>

              <div className={styles.listHeaderActions}>
                {isBulkDeleteMode ? (
                  <label
                    className={styles.listEntryCheckbox}
                    onClick={(event) => event.stopPropagation()}
                  >
                    <input
                      type="checkbox"
                      className={styles.listEntryCheckboxInput}
                      checked={selectedListIds.has(list.id)}
                      disabled={isWatchLater}
                      onChange={() => handleToggleListSelection(list)}
                      aria-label={
                        isWatchLater
                          ? "Lista no disponible para eliminar"
                          : `Seleccionar ${list.name}`
                      }
                    />
                    <span className={styles.listEntryCheckboxIndicator}></span>
                  </label>
                ) : (
                  <>
                    <button
                      type="button"
                      className={styles.listEntryMenuButton}
                      aria-label="Abrir menú de opciones"
                      aria-expanded={openMenuListId === list.id}
                      onClick={(event) => {
                        event.stopPropagation();
                        handleToggleListMenu(list);
                      }}
                    >
                      <i className="fa-solid fa-ellipsis-vertical"></i>
                    </button>

                    {openMenuListId === list.id && (
                      <div className={styles.contextMenu} role="menu">
                        {canAddNews && (
                          <button
                            type="button"
                            className={styles.contextMenuItem}
                            onClick={(event) => {
                              event.stopPropagation();
                              handleAddNewsToList(list);
                            }}
                          >
                          <i className="fa-solid fa-circle-plus"></i> Añadir Post
                          </button>
                        )}

                        {canEdit && (
                          <button
                            type="button"
                            className={styles.contextMenuItem}
                            onClick={(event) => {
                              event.stopPropagation();
                              handleEditList(list);
                            }}
                          >
                            <i className="fa-solid fa-pen"></i> Editar
                          </button>
                        )}

                        {canDelete && (
                          <button
                            type="button"
                            className={styles.contextMenuItemDanger}
                            onClick={(event) => {
                              event.stopPropagation();
                              handleDeleteList(list);
                            }}
                          >
                            <i className="fa-solid fa-trash"></i> Eliminar
                          </button>
                        )}

                        {canRemoveSaved && (
                          <button
                            type="button"
                            className={styles.contextMenuItemDanger}
                            onClick={(event) => {
                              event.stopPropagation();
                              handleRemoveSavedList(list);
                            }}
                          >
                            <i className="fa-solid fa-xmark"></i> Quitar de guardadas
                          </button>
                        )}
                      </div>
                    )}
                  </>
                )}
              </div>
            </div>
            <div className={styles.previewFrame}>
              {previewPost ? (
                <>
                  <div className={styles.previewHeadline}>
                    <span className={styles.previewSource}>{previewPost.displayName}</span>
                    <span className={styles.previewHandle}>{previewPost.handle}</span>
                  </div>
                  <p
                    className={styles.previewExcerpt}
                    style={{
                      WebkitLineClamp: previewLineClamp,
                    }}
                  >
                    {previewPost.text}
                  </p>
                  {canShowMediaPreview && (
                    <div className={styles.previewMedia} aria-hidden>
                      {previewPost.media && (
                        <div
                          className={styles.previewImage}
                          style={{ backgroundImage: `url(${previewPost.media})` }}
                        />
                      )}
                      {previewPost.video && (
                        <div className={styles.previewVideoPlaceholder}>
                          <i className="fa-solid fa-video"></i>
                          <span>Video</span>
                        </div>
                      )}
                      {Array.isArray(previewPost.links) && previewPost.links.length > 0 && (
                        <div className={styles.previewLinks}>
                          {previewPost.links.slice(0, 2).map((link) => {
                            const label = getLinkLabel(link);
                            return label ? (
                              <span key={label} className={styles.previewLinkItem}>
                                {label}
                              </span>
                            ) : null;
                          })}
                        </div>
                      )}
                    </div>
                  )}
                  <span className={styles.previewHint}>Abrir lista completa</span>
                </>
              ) : (
                <span className={styles.previewEmpty}>Aún no hay publicaciones guardadas</span>
              )}
            </div>
          </div>
        </button>
      </article>
    );
  };

  const handleToggleListMenu = (list) => {
    setOpenMenuListId((current) => (current === list.id ? null : list.id));
  };

  const handleEditList = (list) => {
    setEditingList(list);
    setIsCreatingList(false);
    setEditValues({
      name: list.name,
      description: list.description ?? "",
      visibility: list.visibility ?? "public",
    });
    setOpenMenuListId(null);
  };

  const handleDeleteList = (list) => {
    setDeleteConfirmList(list);
    setOpenMenuListId(null);
  };

  const handleRemoveSavedList = (list) => {
    setRemoveSavedConfirmList(list);
    setOpenMenuListId(null);
  };

  const handleConfirmDelete = () => {
    if (!deleteConfirmList) return;

    const id = deleteConfirmList.id;
    removeList(id);

    if (activeListId === id) {
      setActiveListId(null);
      setSelectedPostId(null);
      rememberSnapshot({ activeListId: null, selectedPostId: null });
    }

    setOpenMenuListId(null);
    setDeleteConfirmList(null);
    showFeedback({
      message: `Lista "${deleteConfirmList.name}" eliminada`,
    });
  };

  const handleConfirmRemoveSaved = () => {
    if (!removeSavedConfirmList) return;

    const id = removeSavedConfirmList.id;
    removeList(id);

    if (activeListId === id) {
      setActiveListId(null);
      setSelectedPostId(null);
      rememberSnapshot({ activeListId: null, selectedPostId: null });
    }

    setOpenMenuListId(null);
    setRemoveSavedConfirmList(null);
    showFeedback({
      message: `Lista "${removeSavedConfirmList.name}" quitada de guardadas`,
    });
  };

  const handleCloseAllModals = () => {
    setEditingList(null);
    setDeleteConfirmList(null);
    setRemoveSavedConfirmList(null);
    setOpenMenuListId(null);
    setIsCreatingList(false);
    setBulkDeleteConfirmOpen(false);
  };

  const handleOpenCreateList = () => {
    setEditingList(null);
    setEditValues({
      name: "",
      description: "",
      visibility: "public",
    });
    setIsCreatingList(true);
  };

  const handleSaveList = () => {
    if (isCreatingList) {
      const createdList = createList(editValues);
      showFeedback({
        message: `Lista "${createdList.name}" creada`,
      });
      setIsCreatingList(false);
      setEditValues({
        name: "",
        description: "",
        visibility: "public",
      });
      return;
    }

    if (editingList) {
      updateList(editingList.id, editValues);
      showFeedback({
        message: `Lista "${editValues.name}" actualizada`,
      });
      setEditingList(null);
    }
  };

  const handleStartBulkDelete = () => {
    setIsBulkDeleteMode(true);
    setSelectedListIds(new Set());
    setOpenMenuListId(null);
  };

  const handleCancelBulkDelete = () => {
    setIsBulkDeleteMode(false);
    setSelectedListIds(new Set());
    setBulkDeleteConfirmOpen(false);
  };

  const handleToggleListSelection = (list) => {
    if (!list || list.id === "ver-mas-tarde") {
      return;
    }

    setSelectedListIds((current) => {
      const next = new Set(current);
      if (next.has(list.id)) {
        next.delete(list.id);
      } else {
        next.add(list.id);
      }
      return next;
    });
  };

  const handleConfirmBulkDelete = () => {
    if (selectedListIds.size === 0) {
      return;
    }

    selectedListIds.forEach((listId) => {
      if (listId === "ver-mas-tarde") {
        return;
      }
      removeList(listId);
      if (activeListId === listId) {
        setActiveListId(null);
        setSelectedPostId(null);
      }
    });

    rememberSnapshot({ activeListId: null, selectedPostId: null });
    handleCancelBulkDelete();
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
          ref={scrollContainerRef}
          className={`${layoutStyles.contentRegion} ${threeColumnStyles.threeColumnLayout} ${styles.contentArea}`.trim()}
        >
          <div className={threeColumnStyles.threeColumnMain}>
            {addingNewsForList ? (
              // ============================
              // MODO: AÑADIR NOTICIAS A LISTA
              // ============================
              <section className={styles.addNewsMain} aria-label="Añadir noticias a una lista">
                {selectedAddNewsPost ? (
                  <PostDetailPanel
                    post={selectedAddNewsPost}
                    onBack={handleCloseAddNewsPostDetail}
                    backButtonAriaLabel="Volver a los resultados"
                    onEditPost={handleEditPost}
                    onOpenProfile={handleOpenProfile}
                    visibilityRootRef={scrollContainerRef}
                    initialConversationMode={addNewsConversationMode}
                    autoFocusComposer={addNewsConversationMode === "discursion"}
                  />
                ) : (
                  <AddNewsToListView
                    targetList={addingNewsForList}
                    onBack={handleCloseAddNewsView}
                    onSelectPost={handleSelectAddNewsPost}
                    onOpenDiscussion={handleOpenAddNewsDiscussionShortcut}
                    onEditPost={handleEditPost}
                    onOpenProfile={handleOpenProfile}
                  />
                )}
              </section>
            ) : (
              // ============================
              // MODO: LISTAS (overview / detalle / post)
              // ============================
              <section className={styles.listsMain} aria-label="Listas guardadas">
                <div className={styles.listsColumn}>
                  <div className={scrollAreaClassName}>
                    {selectedPost ? (
                      <PostDetailPanel
                        className={styles.postDetailPanel}
                        post={selectedPost}
                        onBack={handleClosePostDetail}
                        backButtonAriaLabel="Volver a la lista"
                        onEditPost={handleEditPost}
                        onOpenProfile={handleOpenProfile}
                        visibilityRootRef={scrollContainerRef}
                        initialConversationMode={detailConversationMode}
                        autoFocusComposer={detailConversationMode === "discursion"}
                      />
                    ) : activeList ? (
                      <ListDetail
                        list={activeList}
                        onBack={handleBackToOverview}
                        onSelectPost={handleSelectPost}
                        onOpenDiscussion={handleOpenDiscussionShortcut}
                        onEditPost={handleEditPost}
                        onOpenProfile={handleOpenProfile}
                        onOpenMenu={handleToggleListMenu}
                        onEditList={handleEditList}
                        onDeleteList={handleDeleteList}
                        onRemoveSavedList={handleRemoveSavedList}
                        onAddNewsToList={handleAddNewsToList}
                        openMenuListId={openMenuListId}
                      />
                    ) : (
                      <>
                        <div className={styles.listsSearchRow}>
                          <button
                            type="button"
                            className={styles.listsFilterButton}
                            aria-label="Abrir filtros de listas"
                          >
                            <i className="fa-solid fa-sliders" aria-hidden="true"></i>
                          </button>
                          <label className={styles.listsSearch}>
                            <i
                              className="fa-solid fa-magnifying-glass"
                              aria-hidden="true"
                            ></i>
                            <input
                              type="search"
                              placeholder="Buscar listas guardadas"
                              aria-label="Buscar listas guardadas"
                              value={listSearchValue}
                              maxLength={LIMITS.searchMaxLength}
                              onChange={(event) => setListSearchValue(event.target.value)}
                            />
                          </label>
                          <div className={styles.listsSearchActions}>
                            {isBulkDeleteMode ? (
                              <>
                                <button
                                  type="button"
                                  className={styles.listsActionButton}
                                  aria-label="Cancelar selección"
                                  onClick={handleCancelBulkDelete}
                                >
                                  <i className="fa-solid fa-xmark" aria-hidden="true"></i>
                                </button>
                                <button
                                  type="button"
                                  className={styles.listsActionButton}
                                  aria-label="Confirmar selección"
                                  onClick={() => {
                                    if (selectedListIds.size > 0) {
                                      setBulkDeleteConfirmOpen(true);
                                    }
                                  }}
                                >
                                  <i className="fa-solid fa-check" aria-hidden="true"></i>
                                </button>
                              </>
                            ) : (
                              <>
                                <button
                                  type="button"
                                  className={styles.listsActionButton}
                                  aria-label="Crear nueva lista"
                                  onClick={handleOpenCreateList}
                                >
                                  <i className="fa-solid fa-plus" aria-hidden="true"></i>
                                </button>
                                <button
                                  type="button"
                                  className={styles.listsActionButton}
                                  aria-label="Eliminar listas"
                                  onClick={handleStartBulkDelete}
                                >
                                  <i className="fa-solid fa-trash" aria-hidden="true"></i>
                                </button>
                              </>
                            )}
                          </div>
                        </div>
                        <div className={styles.listsOverview}>
                          <div className={styles.listsGrid}>
                            {filteredLists.map((list) => renderListPreview(list))}
                          </div>
                        </div>
                      </>
                    )}
                  </div>
                </div>
              </section>
            )}
          </div>

          <aside
            ref={asideRef}
            className={`${threeColumnStyles.threeColumnAside} ${styles.asideRail}`.trim()}
          >
            <div
              className={threeColumnStyles.threeColumnAsideInner}
              data-aside-inner
            >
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
                onItemClick={handleOpenProfile}
              />
            </div>
          </aside>

          <ListEditorModal
            isOpen={Boolean(editingList) || isCreatingList}
            title={editingList ? "Editar lista" : "Nueva lista"}
            confirmLabel={editingList ? "Guardar cambios" : "Crear lista"}
            values={editValues}
            onChange={setEditValues}
            onCancel={handleCloseAllModals}
            onConfirm={handleSaveList}
          />

          <ConfirmationDialog
            isOpen={Boolean(deleteConfirmList)}
            title={`Eliminar lista "${deleteConfirmList?.name ?? ""}"`}
            description="Esta acción no se puede deshacer. ¿Quieres eliminar la lista?"
            confirmLabel="Eliminar"
            cancelLabel="Cancelar"
            onCancel={handleCloseAllModals}
            onConfirm={handleConfirmDelete}
          />

          <ConfirmationDialog
            isOpen={Boolean(removeSavedConfirmList)}
            title={`Quitar lista "${removeSavedConfirmList?.name ?? ""}"`}
            description="Esta lista dejará de aparecer en tu colección guardada. ¿Seguro que quieres continuar?"
            confirmLabel="Quitar"
            cancelLabel="Cancelar"
            onCancel={handleCloseAllModals}
            onConfirm={handleConfirmRemoveSaved}
          />

          <ConfirmationDialog
            isOpen={bulkDeleteConfirmOpen}
            title="Eliminar listas seleccionadas"
            description="¿Quieres continuar?"
            confirmLabel="Eliminar"
            cancelLabel="Cancelar"
            onCancel={() => setBulkDeleteConfirmOpen(false)}
            onConfirm={handleConfirmBulkDelete}
          />
        </div>
      </div>
    </div>
  );
}
