import { POST_ITEM_TYPE, PostItemList } from "@/components/posts";
import { useI18n } from "@/i18n/I18nContext";
import styles from "./NewsResultsList.module.css";

/**
 * Renders the news branch of Explore search results.
 *
 * The list delegates post-specific behavior to the injected behavior contract
 * so search can reuse canonical post card interactions without owning route or
 * detail-panel rules itself.
 *
 * @param {Object} props
 * @param {Array<Object>} props.news Search-backed news rows to render.
 * @param {Object} props.postBehaviorContract Post interaction adapter for search results.
 * @param {Object|null} [props.loadMore] Pagination control forwarded to the post list.
 * @param {Function} [props.onEditNews] Optional edit handler forwarded to post cards.
 * @returns {JSX.Element}
 */
export default function NewsResultsList({
  news,
  loadMore = null,
  postBehaviorContract,
  onEditNews,
}) {
  const { t } = useI18n();
  return (
    <section aria-label={t("search.relatedPostsLabel", {}, "Related posts")}>
      <h2 className={styles.sectionTitle}>{t("search.posts", {}, "Posts")}</h2>
      <PostItemList
        type={POST_ITEM_TYPE.news}
        items={news}
        loadMore={loadMore}
        showEmptyState={false}
        postBehaviorContract={postBehaviorContract}
        onEditNews={onEditNews}
      />
    </section>
  );
}
