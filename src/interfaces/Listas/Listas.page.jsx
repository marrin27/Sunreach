import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

import layoutStyles from "../../shared/styles/AppLayout.module.css";
import threeColumnStyles from "../../shared/styles/ThreeColumnLayout.module.css";
import styles from "./Listas.module.css";
import { NavigationSidebar } from "../../components/navigation/NavigationSidebar";
import AsideSearch from "../../components/aside/AsideSearch";
import { TrendPanel } from "../../components/aside/TrendPanel";
import FeaturedSourcesPanel from "../../components/aside/FeaturedSourcesPanel";
import { PostDetailPanel } from "../../components/feeds";
import ConfirmationDialog from "../../components/ui/ConfirmationDialog";
import { LISTS_FEATURED_SOURCES } from "./Listas.data";
import { getExploreParaTiTopTrends } from "../../shared/data/explore";
import ListDetail from "./ListDetail";
import { LIMITS } from "../../shared/config/constants";
import AddNewsToListView from "./AddNewsToList";
import ListEditorModal from "../../components/composer/ListEditorModal";
import { useFeedback } from "../../shared/contexts/FeedbackContext";
import { PostProfileProvider } from "../../shared/contexts/PostProfileContext";
import { useUserLists } from "../../shared/contexts/UserListsContext";
import { usePostInteraction } from "../../shared/contexts/PostInteractionContext";
import { useAppShell } from "../../shared/contexts/AppShellContext";
import { SidebarActionsProvider } from "../../shared/contexts/SidebarActionsContext";
import { ListDetailProvider } from "../../shared/contexts/ListDetailContext";
import { AddNewsToListProvider } from "../../shared/contexts/AddNewsToListContext";
import { getLinkLabel } from "../../shared/utils/links";
import { useScrollRestore } from "../../shared/hooks/useScrollRestore";
import useParallelAsideScroll from "../../shared/utils/useParallelAsideScroll";
import useRememberState from "../../shared/hooks/useRememberState";
import useDetailSelection from "../../shared/hooks/useDetailSelection";
import useModalState from "../../shared/hooks/useModalState";
import useConfirmAction from "../../shared/hooks/useConfirmAction";
import useViewNavigationActions from "../../shared/hooks/useViewNavigationActions";
import usePersistOnUnmount from "../../shared/hooks/usePersistOnUnmount";
import { useViewStateScope } from "../../shared/contexts/ViewStateScopeContext";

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
export default function ListasPage() {
  const {
    activeSection,
    onNavigateSection,
    onLogout,
    onRequestAddNews,
    onOpenProfile,
    onSubmitGlobalSearch,
  } = useAppShell();
  const viewStateScope = useViewStateScope();
  const resolvedInitialScrollTop = viewStateScope?.initialScrollTop ?? 0;
  const resolvedInitialActiveListId = viewStateScope?.initialActiveListId ?? null;
  const resolvedInitialSelectedPostId = viewStateScope?.initialSelectedPostId ?? null;
  const resolvedRememberState = viewStateScope?.onRememberState;
  const scrollContainerRef = useRef(null);
  const asideRef = useRef(null);
  const { lists, createList, updateList, removeList } = useUserLists();
  const { showFeedback } = useFeedback();
  const { registerInteractionHandlers } = usePostInteraction();
  const listsById = useMemo(() => buildListsIndex(lists), [lists]);

  const [activeListId, setActiveListId] = useState(resolvedInitialActiveListId);
  const {
    selectedId: selectedPostId,
    setSelectedId: setSelectedPostId,
    detailConversationMode,
    openDetail,
    openDiscussion,
    closeDetail,
  } = useDetailSelection({ initialSelectedId: resolvedInitialSelectedPostId });
  const [listSearchValue, setListSearchValue] = useState("");
  const [isBulkDeleteMode, setIsBulkDeleteMode] = useState(false);
  const [selectedListIds, setSelectedListIds] = useState(() => new Set());

  // Detalle de posts cuando estás en "Añadir noticias a lista"
  const [selectedAddNewsPost, setSelectedAddNewsPost] = useState(null);
  const [addNewsConversationMode, setAddNewsConversationMode] = useState("comentarios");

  // Estado del menú contextual
  const [openMenuListId, setOpenMenuListId] = useState(null);

  // Estado del modal de edición
  const {
    isOpen: isListEditorOpen,
    preset: listEditorPreset,
    openModal: openListEditorModal,
    closeModal: closeListEditorModal,
  } = useModalState();
  const isCreatingList = listEditorPreset?.mode === "create";
  const editingList = listEditorPreset?.mode === "edit" ? listEditorPreset.list : null;
  const [editValues, setEditValues] = useState({
    name: "",
    description: "",
    visibility: "public",
  });

  const [addingNewsForList, setAddingNewsForList] = useState(null);

  const topExploreTrends = useMemo(() => getExploreParaTiTopTrends(), []);
  const featuredSources = useMemo(() => LISTS_FEATURED_SOURCES, []);

  const activeList = activeListId ? listsById.get(activeListId) : null;
  const selectedPost =
    activeList?.posts?.find((post) => post.id === selectedPostId) ?? null;

  const { rememberState: rememberSnapshotHook, didRememberRef } = useScrollRestore({
    scrollContainerRef,
    initialScrollTop: resolvedInitialScrollTop,
    isDetailOpen: !!selectedPost || !!selectedAddNewsPost,
  });

  useParallelAsideScroll({ asideRef, scrollContainerRef });
  const {
    pendingValue: deleteConfirmList,
    isOpen: isDeleteConfirmOpen,
    requestConfirm: requestDeleteConfirm,
    cancelConfirm: cancelDeleteConfirm,
    confirmAction: confirmDelete,
  } = useConfirmAction({
    onConfirm: (list) => {
      if (!list) return;

      const id = list.id;
      removeList(id);

      if (activeListId === id) {
        setActiveListId(null);
        setSelectedPostId(null);
        rememberSnapshot({ activeListId: null, selectedPostId: null });
      }

      setOpenMenuListId(null);
      showFeedback({
        message: `Lista "${list.name}" eliminada`,
      });
    },
  });

  const {
    pendingValue: removeSavedConfirmList,
    isOpen: isRemoveSavedConfirmOpen,
    requestConfirm: requestRemoveSavedConfirm,
    cancelConfirm: cancelRemoveSavedConfirm,
    confirmAction: confirmRemoveSaved,
  } = useConfirmAction({
    onConfirm: (list) => {
      if (!list) return;

      const id = list.id;
      removeList(id);

      if (activeListId === id) {
        setActiveListId(null);
        setSelectedPostId(null);
        rememberSnapshot({ activeListId: null, selectedPostId: null });
      }

      setOpenMenuListId(null);
      showFeedback({
        message: `Lista "${list.name}" quitada de guardadas`,
      });
    },
  });

  const {
    isOpen: isBulkDeleteConfirmOpen,
    requestConfirm: openBulkDeleteConfirm,
    cancelConfirm: closeBulkDeleteConfirm,
    confirmAction: confirmBulkDelete,
  } = useConfirmAction({
    onConfirm: () => {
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
    },
  });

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

  // Construye un snapshot reutilizable de la posición y permite almacenarlo en la app.
  const { remember: rememberSnapshot } = useRememberState({
    rememberState: rememberSnapshotHook,
    didRememberRef,
    onRememberState: resolvedRememberState,
    getBasePayload: () => ({
      scrollTop: undefined,
      activeListId,
      selectedPostId,
      addingNewsForList: addingNewsForList?.id ?? null,
    }),
  });

  // Guarda la última posición conocida al desmontar la vista de listas.
  usePersistOnUnmount({
    didRememberRef,
    persist: rememberSnapshot,
  });

  // El hook useScrollRestore se encarga de observar, restaurar y persistir el scroll.

  const {
    handleNavigate,
    handleAddNews,
    handleLogout,
  } = useViewNavigationActions({
    rememberState: rememberSnapshot,
    didRememberRef,
    onNavigateSection,
    onRequestAddNews,
    onLogout,
    originView: "lists",
    originSection: "Listas",
  });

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
    [didRememberRef, onOpenProfile, rememberSnapshot]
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

  const handleSelectPost = useCallback((post, options = {}) => {
    if (!post) return;
    openDetail(post.id, options);
    rememberSnapshot({ selectedPostId: post.id });
  }, [openDetail, rememberSnapshot]);

  useEffect(() => {
    return registerInteractionHandlers({
      openPostDetail: (post, options = {}) => {
        if (!post?.id) return;
        handleSelectPost(post, options);
      },
    });
  }, [handleSelectPost, registerInteractionHandlers]);

  const handleOpenDiscussionShortcut = (post) => {
    if (!post) return;
    openDiscussion(post.id);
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
    closeDetail();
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
    openListEditorModal({ mode: "edit", list });
    setEditValues({
      name: list.name,
      description: list.description ?? "",
      visibility: list.visibility ?? "public",
    });
    setOpenMenuListId(null);
  };

  const handleDeleteList = (list) => {
    requestDeleteConfirm(list);
    setOpenMenuListId(null);
  };

  const handleRemoveSavedList = (list) => {
    requestRemoveSavedConfirm(list);
    setOpenMenuListId(null);
  };

  const handleCloseAllModals = () => {
    closeListEditorModal();
    cancelDeleteConfirm();
    cancelRemoveSavedConfirm();
    setOpenMenuListId(null);
    closeBulkDeleteConfirm();
  };

  const handleOpenCreateList = () => {
    openListEditorModal({ mode: "create" });
    setEditValues({
      name: "",
      description: "",
      visibility: "public",
    });
  };

  const handleSaveList = () => {
    if (isCreatingList) {
      const createdList = createList(editValues);
      showFeedback({
        message: `Lista "${createdList.name}" creada`,
      });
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
      closeListEditorModal();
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
    closeBulkDeleteConfirm();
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

  const scrollAreaClassName = [
    styles.listsScrollArea,
    !activeList && !selectedPost ? styles.overviewScrollArea : "",
    activeList && !selectedPost ? styles.detailScrollArea : "",
    selectedPost ? styles.postDetailMode : "",
  ]
    .filter(Boolean)
    .join(" ");

  const listDetailContextValue = {
    onBack: handleBackToOverview,
    onSelectPost: handleSelectPost,
    onOpenDiscussion: handleOpenDiscussionShortcut,
    onEditPost: handleEditPost,
    onOpenProfile: handleOpenProfile,
    onOpenMenu: handleToggleListMenu,
    onEditList: handleEditList,
    onDeleteList: handleDeleteList,
    onRemoveSavedList: handleRemoveSavedList,
    onAddNewsToList: handleAddNewsToList,
    openMenuListId,
  };

  const addNewsToListContextValue = {
    onBack: handleCloseAddNewsView,
    onSelectPost: handleSelectAddNewsPost,
    onOpenDiscussion: handleOpenAddNewsDiscussionShortcut,
    onEditPost: handleEditPost,
    onOpenProfile: handleOpenProfile,
  };

  return (
    <SidebarActionsProvider
      value={{
        onNavigate: handleNavigate,
        onAddNews: handleAddNews,
        onLogout: handleLogout,
      }}
    >
      <PostProfileProvider onOpenProfile={handleOpenProfile}>
      <div className={`${layoutStyles.page} ${styles.listsPage}`}>
      <div className={`${layoutStyles.layout} ${styles.listsLayout}`}>
        <NavigationSidebar
          className={layoutStyles.sidebarRail}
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
                    visibilityRootRef={scrollContainerRef}
                    initialConversationMode={addNewsConversationMode}
                    autoFocusComposer={addNewsConversationMode === "discursion"}
                  />
                ) : (
                  <AddNewsToListProvider value={addNewsToListContextValue}>
                    <AddNewsToListView
                      targetList={addingNewsForList}
                    />
                  </AddNewsToListProvider>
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
                        visibilityRootRef={scrollContainerRef}
                        initialConversationMode={detailConversationMode}
                        autoFocusComposer={detailConversationMode === "discursion"}
                      />
                    ) : activeList ? (
                      <ListDetailProvider value={listDetailContextValue}>
                        <ListDetail list={activeList} />
                      </ListDetailProvider>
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
                                      openBulkDeleteConfirm(true);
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
            isOpen={isListEditorOpen}
            title={editingList ? "Editar lista" : "Nueva lista"}
            confirmLabel={editingList ? "Guardar cambios" : "Crear lista"}
            values={editValues}
            onChange={setEditValues}
            onCancel={handleCloseAllModals}
            onConfirm={handleSaveList}
          />

          <ConfirmationDialog
            isOpen={isDeleteConfirmOpen}
            title={`Eliminar lista "${deleteConfirmList?.name ?? ""}"`}
            description="Esta acción no se puede deshacer. ¿Quieres eliminar la lista?"
            confirmLabel="Eliminar"
            cancelLabel="Cancelar"
            onCancel={cancelDeleteConfirm}
            onConfirm={confirmDelete}
          />

          <ConfirmationDialog
            isOpen={isRemoveSavedConfirmOpen}
            title={`Quitar lista "${removeSavedConfirmList?.name ?? ""}"`}
            description="Esta lista dejará de aparecer en tu colección guardada. ¿Seguro que quieres continuar?"
            confirmLabel="Quitar"
            cancelLabel="Cancelar"
            onCancel={cancelRemoveSavedConfirm}
            onConfirm={confirmRemoveSaved}
          />

          <ConfirmationDialog
            isOpen={isBulkDeleteConfirmOpen}
            title="Eliminar listas seleccionadas"
            description="¿Quieres continuar?"
            confirmLabel="Eliminar"
            cancelLabel="Cancelar"
            onCancel={closeBulkDeleteConfirm}
            onConfirm={confirmBulkDelete}
          />
        </div>
      </div>
      </div>
    </PostProfileProvider>
    </SidebarActionsProvider>
  );
}
