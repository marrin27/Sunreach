import { FEED_ITEM_TYPE, FeedItemList } from "../../../../../components/feeds";
import { useI18n } from "../../../../../contexts/I18nContext";
import styles from "./NewsResultsList.module.css";

/**
 * Renders the news branch of Explore search results.
 *
 * The list delegates feed-specific behavior to the injected behavior contract
 * so search can reuse canonical feed card interactions without owning route or
 * detail-panel rules itself.
 *
 * @param {Object} props
 * @param {Array<Object>} props.news Search-backed news rows to render.
 * @param {Object} props.feedBehaviorContract Feed interaction adapter for search results.
 * @param {Function} [props.onEditNews] Optional edit handler forwarded to feed cards.
 * @returns {JSX.Element}
 */
export default function NewsResultsList({
  news,
  feedBehaviorContract,
  onEditNews,
}) {
  const { t } = useI18n();
  return (
    <section aria-label={t("search.relatedPostsLabel", {}, "Publicaciones relacionadas")}>
      <h2 className={styles.sectionTitle}>{t("search.posts", {}, "Publicaciones")}</h2>
      <FeedItemList
        type={FEED_ITEM_TYPE.news}
        items={news}
        showEmptyState={false}
        feedBehaviorContract={feedBehaviorContract}
        onEditNews={onEditNews}
      />
    </section>
  );
}
