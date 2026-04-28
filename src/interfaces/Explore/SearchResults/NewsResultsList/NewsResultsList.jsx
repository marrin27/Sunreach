import { FEED_ITEM_TYPE, FeedItemList } from "../../../../components/feeds";
import { useI18n } from "../../../../shared/contexts/I18nContext";
import styles from "./NewsResultsList.module.css";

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
