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
import profileStyles from "../Profile/Profile.module.css";
import followingStyles from "../Siguiendo/Siguiendo.module.css";
import { NavigationSidebar } from "../../components/NavigationSidebar";
import { PostDetailPanel } from "../../components/PostDetailPanel";
import IconButton from "../../components/IconButton";
import AsideSearch from "../../components/AsideSearch";
import { TrendPanel } from "../../components/TrendPanel";
import FeaturedSourcesPanel from "../../components/FeaturedSourcesPanel";
import { LISTS_FEATURED_SOURCES, LISTS_OVERVIEW } from "./Listas.data";
import { getExploreParaTiTopTrends } from "../../shared/data/explore";
import ListDetail from "./ListDetail";
import { LIMITS } from "../../shared/config/constants";
import AddNewsToListView from "./AddNewsToList";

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
  const latestScrollTopRef = useRef(initialScrollTop ?? 0);

  const [lists, setLists] = useState(() =>
    LISTS_OVERVIEW.slice(0, LIMITS.listsMaxCount).map((list) => ({
      ...list,
      posts: Array.isArray(list.posts)
        ? list.posts.slice(0, LIMITS.listPostsMaxCount)
        : [],
    }))
  );
  const listsById = useMemo(() => buildListsIndex(lists), [lists]);

  const [activeListId, setActiveListId] = useState(initialActiveListId);
  const [selectedPostId, setSelectedPostId] = useState(initialSelectedPostId);

  // Detalle de posts cuando estás en "Añadir noticias a lista"
  const [selectedAddNewsPost, setSelectedAddNewsPost] = useState(null);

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

  const topExploreTrends = useMemo(() => getExploreParaTiTopTrends(), []);
  const featuredSources = useMemo(() => LISTS_FEATURED_SOURCES, []);

  const activeList = activeListId ? listsById.get(activeListId) : null;
  const selectedPost =
    activeList?.posts?.find((post) => post.id === selectedPostId) ?? null;

  // Mantiene la posición conocida alineada con la prop inicial cada vez que se actualiza.
  useEffect(() => {
    latestScrollTopRef.current = initialScrollTop ?? 0;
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
      latestScrollTopRef.current = node.scrollTop ?? 0;
    };

    node.addEventListener("scroll", handleScroll, { passive: true });
    latestScrollTopRef.current = node.scrollTop ?? latestScrollTopRef.current ?? 0;

    return () => {
      node.removeEventListener("scroll", handleScroll);
    };
  }, [selectedPost, selectedAddNewsPost]);

  // Restaura la posición almacenada cuando vuelve a estar visible la lista o la vista de AddNews.
  useLayoutEffect(() => {
    if (selectedPost || selectedAddNewsPost) {
      return undefined;
    }

    const node = scrollContainerRef.current;
    if (!node) {
      return undefined;
    }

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
  }, [initialScrollTop, selectedPost, selectedAddNewsPost]);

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
    rememberSnapshot({ selectedPostId: post.id });
  };

  const handleClosePostDetail = () => {
    setSelectedPostId(null);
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
  };

  const handleCloseAddNewsPostDetail = () => {
    setSelectedAddNewsPost(null);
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
    const postCountLabel = `${list.posts?.length ?? 0} posts`;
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
                        <i className="fa-solid fa-circle-plus"></i> Añadir a "{list.name}"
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
                          {previewPost.links.slice(0, 2).map((link) => (
                            <span key={link} className={styles.previewLinkItem}>
                              {link}
                            </span>
                          ))}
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
    setEditValues({
      name: list.name,
      description: list.description ?? "",
      visibility: list.visibility ?? "public",
    });
    setOpenMenuListId(null);
  };

  const handleSaveEditedList = () => {
    editingList.name = editValues.name;
    editingList.description = editValues.description;
    editingList.visibility = editValues.visibility;
    setEditingList(null);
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

    setLists((prev) => prev.filter((l) => l.id !== id));

    if (activeListId === id) {
      setActiveListId(null);
      setSelectedPostId(null);
      rememberSnapshot({ activeListId: null, selectedPostId: null });
    }

    setOpenMenuListId(null);
    setDeleteConfirmList(null);
  };

  const handleConfirmRemoveSaved = () => {
    if (!removeSavedConfirmList) return;

    const id = removeSavedConfirmList.id;

    setLists((prev) => prev.filter((l) => l.id !== id));

    if (activeListId === id) {
      setActiveListId(null);
      setSelectedPostId(null);
      rememberSnapshot({ activeListId: null, selectedPostId: null });
    }

    setOpenMenuListId(null);
    setRemoveSavedConfirmList(null);
  };

  const handleCloseAllModals = () => {
    setEditingList(null);
    setDeleteConfirmList(null);
    setRemoveSavedConfirmList(null);
    setOpenMenuListId(null);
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
                    postComponentProps={{ onOpenProfile }}
                  />
                ) : (
                  <AddNewsToListView
                    targetList={addingNewsForList}
                    onBack={handleCloseAddNewsView}
                    onSelectPost={handleSelectAddNewsPost}
                    onOpenProfile={onOpenProfile}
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
                        postComponentProps={{ onOpenProfile }}
                      />
                    ) : activeList ? (
                      <ListDetail
                        list={activeList}
                        onBack={handleBackToOverview}
                        onSelectPost={handleSelectPost}
                        onOpenProfile={onOpenProfile}
                        onOpenMenu={handleToggleListMenu}
                        onEditList={handleEditList}
                        onDeleteList={handleDeleteList}
                        onRemoveSavedList={handleRemoveSavedList}
                        onAddNewsToList={handleAddNewsToList}
                        openMenuListId={openMenuListId}
                      />
                    ) : (
                      <div className={styles.listsOverview}>
                        <div className={styles.listsGrid}>
                          {lists.map((list) => renderListPreview(list))}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </section>
            )}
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

          {/* MODAL EDITAR LISTA */}
          {editingList && (
            <div className={profileStyles.modalBackdrop}>
              <div className={profileStyles.modalContent} role="dialog" aria-modal="true">
                <header className={profileStyles.modalHeader}>
                  <h2>Editar lista</h2>
                  <IconButton
                    className={profileStyles.modalCloseButton}
                    icon="fa-solid fa-xmark"
                    label="Cerrar"
                    onClick={handleCloseAllModals}
                  />
                </header>

                <div className={profileStyles.modalBody}>
                  <label className={profileStyles.modalField}>
                    <span>Título</span>
                    <input
                      type="text"
                      value={editValues.name}
                      maxLength={LIMITS.listTitleMaxLength}
                      onChange={(e) =>
                        setEditValues({ ...editValues, name: e.target.value })
                      }
                    />
                  </label>

                  <label className={profileStyles.modalField}>
                    <span>Descripción</span>
                    <textarea
                      value={editValues.description}
                      maxLength={LIMITS.listDescriptionMaxLength}
                      onChange={(e) =>
                        setEditValues({ ...editValues, description: e.target.value })
                      }
                    />
                  </label>

                  <label className={profileStyles.modalField}>
                    <span>Privacidad</span>
                    <div className={styles.radioGroup}>
                      <label className={styles.radioOption}>
                        <input
                          type="radio"
                          name="edit-visibility"
                          value="public"
                          checked={editValues.visibility === "public"}
                          onChange={(e) =>
                            setEditValues({ ...editValues, visibility: e.target.value })
                          }
                        />
                        <span>Pública</span>
                      </label>
                      <label className={styles.radioOption}>
                        <input
                          type="radio"
                          name="edit-visibility"
                          value="private"
                          checked={editValues.visibility === "private"}
                          onChange={(e) =>
                            setEditValues({ ...editValues, visibility: e.target.value })
                          }
                        />
                        <span>Privada</span>
                      </label>
                    </div>
                  </label>
                </div>

                <footer className={profileStyles.modalFooter}>
                  <button
                    className={profileStyles.modalCancelButton}
                    onClick={handleCloseAllModals}
                  >
                    Cancelar
                  </button>

                  <button
                    className={profileStyles.modalSaveButton}
                    onClick={handleSaveEditedList}
                  >
                    Guardar cambios
                  </button>
                </footer>
              </div>
            </div>
          )}

          {/* MODAL CONFIRMAR ELIMINAR */}
          {deleteConfirmList && (
            <div className={followingStyles.confirmOverlay}>
              <div className={followingStyles.confirmModal} role="dialog" aria-modal="true">
                <header className={followingStyles.confirmHeader}>
                  <h2 className={followingStyles.confirmTitle}>
                    Eliminar lista "{deleteConfirmList.name}"
                  </h2>
                </header>

                <p className={followingStyles.confirmMessage}>
                  Esta acción no se puede deshacer. ¿Quieres eliminar la lista?
                </p>

                <div className={followingStyles.confirmActions}>
                  <button
                    className={followingStyles.confirmSecondaryButton}
                    onClick={handleCloseAllModals}
                  >
                    Cancelar
                  </button>

                  <button
                    className={followingStyles.confirmPrimaryButton}
                    onClick={handleConfirmDelete}
                  >
                    Eliminar
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* MODAL CONFIRMAR QUITAR DE GUARDADAS */}
          {removeSavedConfirmList && (
            <div className={followingStyles.confirmOverlay}>
              <div className={followingStyles.confirmModal} role="dialog" aria-modal="true">
                <header className={followingStyles.confirmHeader}>
                  <h2 className={followingStyles.confirmTitle}>
                    Quitar lista "{removeSavedConfirmList.name}"
                  </h2>
                </header>

                <p className={followingStyles.confirmMessage}>
                  Esta lista dejará de aparecer en tu colección guardada. ¿Seguro que quieres continuar?
                </p>

                <div className={followingStyles.confirmActions}>
                  <button
                    className={followingStyles.confirmSecondaryButton}
                    onClick={handleCloseAllModals}
                  >
                    Cancelar
                  </button>

                  <button
                    className={followingStyles.confirmPrimaryButton}
                    onClick={handleConfirmRemoveSaved}
                  >
                    Quitar
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
