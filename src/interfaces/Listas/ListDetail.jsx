import { useMemo, useState } from "react";

import IconButton from "../../components/IconButton";
import { Post } from "../../components/Post";
import styles from "./ListDetail.module.css";
import { LIMITS } from "../../shared/config/constants";

/**
 * Encapsula la vista detallada de una lista reutilizando la disposición
 * del TrendDetail: cabecera fija, descripción y cronología de posts que
 * ocupan toda la columna principal.
 */
export default function ListDetail({
  list,
  onBack,
  onSelectPost,
  onOpenProfile,
  onOpenMenu,
  onEditList,
  onDeleteList,
  onRemoveSavedList,
  onAddNewsToList,
  openMenuListId,
}) {
  if (!list) {
    return null;
  }

  const isOwnList = Boolean(list.createdBy?.isCurrentUser);
  const creatorLabel = isOwnList
    ? list.createdBy?.displayName || "Tú"
    : list.createdBy?.displayName || "Autor desconocido";
  const visibilityLabel = list.visibility === "public" ? "Pública" : "Privada";
  const limitedPosts = useMemo(
    () => (Array.isArray(list.posts) ? list.posts.slice(0, LIMITS.listPostsMaxCount) : []),
    [list.posts]
  );
  const postCountLabel = `${limitedPosts.length} posts`;
  const metaLabel = [creatorLabel, visibilityLabel, postCountLabel].join(" · ");
  const descriptionParagraphs = (list.description || "")
    .split(/\n+/)
    .map((paragraph) => paragraph.trim())
    .filter(Boolean);
  const hasPosts = limitedPosts.length > 0;
  const isWatchLater = list.id === "ver-mas-tarde";
  const canEdit = isOwnList || isWatchLater;
  const canDelete = isOwnList && !isWatchLater;
  const canRemoveSaved = !isOwnList && !isWatchLater;
  const canAddNews = isOwnList || isWatchLater;
  const isMenuOpen = openMenuListId === list.id;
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

  return (
    <section className={styles.detailMain} aria-label={`Detalle de ${list.name}`}>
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
              <h1 className={styles.detailTitle}>{list.name}</h1>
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
                  onOpenMenu?.(list);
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
                        onAddNewsToList?.(list);
                      }}
                    >
                      <i className="fa-solid fa-circle-plus"></i> Añadir noticia
                    </button>
                  )}

                  {canEdit && (
                    <button
                      type="button"
                      className={styles.contextMenuItem}
                      onClick={(event) => {
                        event.stopPropagation();
                        onEditList?.(list);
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
                        onDeleteList?.(list);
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
                        onRemoveSavedList?.(list);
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
            <p key={`${list.id}-paragraph-${index}`}>{paragraph}</p>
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
          aria-label={`Publicaciones guardadas en ${list.name}`}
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
            <div className={styles.postsList}>
              {sortedPosts.map((post) => (
                <Post
                  key={post.id}
                  post={post}
                  onSelect={onSelectPost}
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
  );
}
