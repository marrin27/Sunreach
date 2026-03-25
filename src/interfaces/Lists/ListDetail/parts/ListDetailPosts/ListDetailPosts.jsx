import { FEED_ITEM_TYPE, FeedItemList } from "../../../../../components/feeds";
import styles from "../../ListDetail.module.css";

export default function ListDetailPosts({
  listName,
  hasPosts,
  posts,
  sortMode,
  onSortChange,
  onSelectPost,
  onOpenDiscussion,
  onEditPost,
}) {
  if (!hasPosts) {
    return (
      <p className={styles.emptyListMessage}>Aún no has guardado publicaciones en esta lista.</p>
    );
  }

  return (
    <section className={styles.detailPosts} aria-label={`Publicaciones guardadas en ${listName}`}>
      <header className={styles.postsHeader}>
        <h2 className={styles.postsTitle}>Publicaciones guardadas</h2>
        <div className={styles.sortControl}>
          <span className={styles.sortIcon} aria-hidden>
            <i className="fa-solid fa-caret-down"></i>
          </span>
          <select
            className={styles.sortSelect}
            value={sortMode}
            onChange={(event) => onSortChange(event.target.value)}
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
          items={posts}
          showEmptyState={false}
          onSelect={onSelectPost}
          onOpenDiscussion={onOpenDiscussion}
          onEditPost={onEditPost}
        />
      </div>
    </section>
  );
}
