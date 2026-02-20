import { useMemo, useState } from "react";

import IconButton from "../../components/IconButton";
import FeedItemList from "../../components/FeedItemList/FeedItemList";
import { FEED_ITEM_TYPE } from "../../components/Feeds";
import styles from "./ListDetail.module.css";
import { LIMITS } from "../../shared/config/constants";
import { useListDetailContext } from "../../shared/contexts/ListDetailContext";

/**
 * Encapsula la vista detallada de una lista reutilizando la disposición
 * del TrendDetail: cabecera fija, descripción y cronología de posts que
 * ocupan toda la columna principal.
 */
export default function ListDetail({
  list,
}) {
  const {
    onBack,
    onSelectPost,
    onOpenDiscussion,
    onEditPost,
    onOpenMenu,
    onEditList,
    onDeleteList,
    onRemoveSavedList,
    onAddNewsToList,
    openMenuListId,
  } = useListDetailContext();
  const hasList = Boolean(list);
  const safeList = list ?? {
    id: "",
    name: "",
    createdBy: {},
    visibility: "public",
    posts: [],
    description: "",
  };

  const isOwnList = Boolean(safeList.createdBy?.isCurrentUser);
  const creatorLabel = isOwnList
    ? safeList.createdBy?.displayName || "Tú"
    : safeList.createdBy?.displayName || "Autor desconocido";
  const visibilityLabel = safeList.visibility === "public" ? "Pública" : "Privada";
  const limitedPosts = useMemo(
    () =>
      Array.isArray(safeList.posts)
        ? safeList.posts.slice(0, LIMITS.listPostsMaxCount)
        : [],
    [safeList.posts]
  );
  const postCountLabel = `${limitedPosts.length} noticias`;
  const metaLabel = [creatorLabel, visibilityLabel, postCountLabel].join(" · ");
  const descriptionParagraphs = (safeList.description || "")
    .split(/\n+/)
    .map((paragraph) => paragraph.trim())
    .filter(Boolean);
  const hasPosts = limitedPosts.length > 0;
  const isWatchLater = safeList.id === "ver-mas-tarde";
  const canEdit = isOwnList || isWatchLater;
  const canDelete = isOwnList && !isWatchLater;
  const canRemoveSaved = !isOwnList && !isWatchLater;
  const canAddNews = isOwnList || isWatchLater;
  const isMenuOpen = openMenuListId === safeList.id;
  const [sortMode, setSortMode] = useState("added-desc");

  const sortedPosts = useMemo(() => {
    const base = [...limitedPosts];

    switch (sortMode) {
      case "recent":
        return base.sort(
          (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        );
      case "oldest":
        return base.sort(
          (a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
        );
      case "added-asc":
        return base;
      case "added-desc":
        return base.reverse();
      case "popular":
        return base.sort((a, b) => {
          const aMetric = a.stats?.likes ?? 0;
          const bMetric = b.stats?.likes ?? 0;
          return bMetric - aMetric;
        });
      case "manual":
      default:
        return base;
    }
  }, [limitedPosts, sortMode]);

  if (!hasList) {
    return null;
  }

  return (
    <section className={styles.detailMain} aria-label={`Detalle de ${safeList.name}`}>
      <header className={styles.detailHeader}>
        <IconButton
          className={styles.backButton}
          icon="fa-solid fa-arrow-left"
          label="Volver a tus listas"
          onClick={onBack}
        />
        <div className={styles.headerContent}>
          <div className={styles.headerTopRow}>
            <div className={styles.headerText}>
              <h1 className={styles.detailTitle}>{safeList.name}</h1>
              <p className={styles.detailMeta}>{metaLabel}</p>
            </div>

            <div className={styles.headerActions}>
              <button
                type="button"
                className={styles.listEntryMenuButton}
                aria-label="Abrir menú de opciones"
                aria-expanded={isMenuOpen}
                onClick={(event) => {
                  event.stopPropagation();
                  onOpenMenu?.(safeList);
                }}
              >
                <i className="fa-solid fa-ellipsis-vertical"></i>
              </button>

              {isMenuOpen && (
                <div className={styles.contextMenu} role="menu">
                  {canAddNews && (
                    <button
                      type="button"
                      className={styles.contextMenuItem}
                      onClick={(event) => {
                        event.stopPropagation();
                        onAddNewsToList?.(safeList);
                      }}
                    >
                      <i className="fa-solid fa-circle-plus"></i> Añadir Post"
                    </button>
                  )}

                  {canEdit && (
                    <button
                      type="button"
                      className={styles.contextMenuItem}
                      onClick={(event) => {
                        event.stopPropagation();
                        onEditList?.(safeList);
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
                        onDeleteList?.(safeList);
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
                        onRemoveSavedList?.(safeList);
                      }}
                    >
                      <i className="fa-solid fa-xmark"></i> Quitar de guardadas
                    </button>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </header>

      <div className={styles.detailBody}>
        {descriptionParagraphs.length > 0 ? (
          descriptionParagraphs.map((paragraph, index) => (
            <p key={`${safeList.id}-paragraph-${index}`}>{paragraph}</p>
          ))
        ) : (
          <p className={styles.detailBodyFallback}>
            Esta lista todavía no tiene descripción.
          </p>
        )}
      </div>

      {hasPosts ? (
        <section
          className={styles.detailPosts}
          aria-label={`Publicaciones guardadas en ${safeList.name}`}
        >
          <header className={styles.postsHeader}>
            <h2 className={styles.postsTitle}>Publicaciones guardadas</h2>
            <div className={styles.sortControl}>
              <span className={styles.sortIcon} aria-hidden>
                <i className="fa-solid fa-caret-down"></i>
              </span>
              <select
                className={styles.sortSelect}
                value={sortMode}
                onChange={(event) => setSortMode(event.target.value)}
                aria-label="Ordenar publicaciones"
              >
                <option value="recent">Más recientes primero</option>
                <option value="oldest">Más antiguos primero</option>
                <option value="added-desc">Incluidas recientemente</option>
                <option value="added-asc">Incluidas primero</option>
                <option value="popular">Más populares</option>
                <option value="manual">Manual</option>
              </select>
            </div>
          </header>

          <div className={styles.postsBody}>
            <FeedItemList
              type={FEED_ITEM_TYPE.post}
              items={sortedPosts}
              showEmptyState={false}
              onSelect={onSelectPost}
              onOpenDiscussion={onOpenDiscussion}
              onEditPost={onEditPost}
            />
          </div>
        </section>
      ) : (
        <p className={styles.emptyListMessage}>
          Aún no has guardado publicaciones en esta lista.
        </p>
      )}
    </section>
  );
}
