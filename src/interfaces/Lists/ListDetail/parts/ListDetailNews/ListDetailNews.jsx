import { FEED_ITEM_TYPE, FeedItemList } from "../../../../../components/feeds";
import { useI18n } from "../../../../../contexts/I18nContext";
import styles from "./ListDetailNews.module.css";

/**
 * Renders the sortable news timeline inside list detail.
 *
 * Sorting is controlled by the parent detail page so the news array can be
 * sorted without coupling this presentational part to date or popularity logic.
 *
 * @param {Object} props - News section props.
 * @param {string} props.listName - Display name for accessible labels.
 * @param {boolean} props.hasNews - Whether the list contains news.
 * @param {Array<Object>} props.news - Sorted news entries.
 * @param {string} props.sortMode - Current sort id.
 * @param {Function} props.onSortChange - Sort change callback.
 * @param {Object} props.feedBehaviorContract - Feed behavior adapter contract.
 * @param {Function} props.onEditNews - Edit callback.
 * @returns {import("react").ReactElement} List detail news section.
 */
export default function ListDetailNews({
  listName,
  hasNews,
  news,
  sortMode,
  onSortChange,
  feedBehaviorContract,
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
          feedBehaviorContract={feedBehaviorContract}
          onEditNews={onEditNews}
        />
      </div>
    </section>
  );
}
