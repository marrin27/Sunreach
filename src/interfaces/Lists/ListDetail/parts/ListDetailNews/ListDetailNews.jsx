import { FEED_ITEM_TYPE, FeedItemList } from "../../../../../components/feeds";
import styles from "../../ListDetail.module.css";

export default function ListDetailNews({
  listName,
  hasNews,
  news,
  sortMode,
  onSortChange,
  onSelectNews,
  onOpenDiscussion,
  onEditNews,
}) {
  if (!hasNews) {
    return (
      <p className={styles.emptyListMessage}>Aún no has guardado publicaciones en esta lista.</p>
    );
  }

  return (
    <section className={styles.detailNews} aria-label={`Publicaciones guardadas en ${listName}`}>
      <header className={styles.newsHeader}>
        <h2 className={styles.newsTitle}>Publicaciones guardadas</h2>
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

      <div className={styles.newsBody}>
        <FeedItemList
          type={FEED_ITEM_TYPE.news}
          items={news}
          showEmptyState={false}
          onSelect={onSelectNews}
          onOpenDiscussion={onOpenDiscussion}
          onEditNews={onEditNews}
        />
      </div>
    </section>
  );
}
