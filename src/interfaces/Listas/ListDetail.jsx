import IconButton from "../../components/IconButton";
import { Post } from "../../components/Post";
import styles from "./ListDetail.module.css";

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
  isMenuOpen = false,
  onToggleMenu,
  onRequestRemove,
  onRequestAddNews,
  canAddNews = false,
}) {
  if (!list) {
    return null;
  }

  const isOwnList = Boolean(list.createdBy?.isCurrentUser);
  const creatorLabel = isOwnList
    ? list.createdBy?.displayName || "Tú"
    : list.createdBy?.displayName || "Autor desconocido";
  const visibilityLabel = list.visibility === "public" ? "Pública" : "Privada";
  const postCountLabel = `${list.posts?.length ?? 0} posts`;
  const metaLabel = [creatorLabel, visibilityLabel, postCountLabel].join(" · ");
  const descriptionParagraphs = (list.description || "")
    .split(/\n+/)
    .map((paragraph) => paragraph.trim())
    .filter(Boolean);
  const hasPosts = Array.isArray(list.posts) && list.posts.length > 0;
  const handleToggleMenu = () => onToggleMenu?.(list.id);
  const handleRequestRemove = () => onRequestRemove?.(list);
  const handleRequestAddNews = () => {
    if (!canAddNews) return;
    onRequestAddNews?.(list);
  };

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
          <h1 className={styles.detailTitle}>{list.name}</h1>
          <p className={styles.detailMeta}>{metaLabel}</p>
        </div>

        <div className={styles.headerActions} data-list-menu-zone="true">
          <IconButton
            className={styles.kebabButton}
            icon="fa-solid fa-ellipsis-vertical"
            label={`Acciones para ${list.name}`}
            onClick={handleToggleMenu}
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
                  onClick={handleRequestAddNews}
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
                onClick={handleRequestRemove}
              >
                <span className={styles.menuIcon} aria-hidden="true">
                  <i className="fa-regular fa-trash-can" />
                </span>
                Quitar de tus listas
              </button>
            </div>
          ) : null}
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
            <p className={styles.postsHelper}>
              Abre cualquier nota para revisarla con el mismo panel del feed.
            </p>
          </header>

          <div className={styles.postsBody}>
            <div className={styles.postsList}>
              {list.posts.map((post) => (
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
