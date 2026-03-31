import { FEED_ITEM_TYPE, FeedItemList } from "../../../../../components/feeds";
import { useI18n } from "../../../../../shared/contexts/I18nContext";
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
  const { t } = useI18n();
  if (!hasNews) {
    return (
      <p className={styles.emptyListMessage}>{t("lists.emptyListDetail", {}, "Aún no has guardado publicaciones en esta lista.")}</p>
    );
  }

  return (
    <section className={styles.detailNews} aria-label={t("lists.savedPostsIn", { name: listName }, `Publicaciones guardadas en ${listName}`)}>
      <header className={styles.newsHeader}>
        <h2 className={styles.newsTitle}>{t("lists.savedPosts", {}, "Publicaciones guardadas")}</h2>
        <div className={styles.sortControl}>
          <span className={styles.sortIcon} aria-hidden>
            <i className="fa-solid fa-caret-down"></i>
          </span>
          <select
            className={styles.sortSelect}
            value={sortMode}
            onChange={(event) => onSortChange(event.target.value)}
            aria-label={t("lists.sortPosts", {}, "Ordenar publicaciones")}
          >
            <option value="recent">{t("lists.sort.recent", {}, "Más recientes primero")}</option>
            <option value="oldest">{t("lists.sort.oldest", {}, "Más antiguos primero")}</option>
            <option value="added-desc">{t("lists.sort.addedRecent", {}, "Incluidas recientemente")}</option>
            <option value="added-asc">{t("lists.sort.addedFirst", {}, "Incluidas primero")}</option>
            <option value="popular">{t("lists.sort.popular", {}, "Más populares")}</option>
            <option value="manual">{t("lists.sort.manual", {}, "Manual")}</option>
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
