import { FEED_ITEM_TYPE, FeedItemList } from "../../../../components/feeds";
import styles from "./NewsResultsList.module.css";

export default function NewsResultsList({
  news,
  onOpenDiscussion,
  onEditNews,
}) {
  return (
    <section aria-label="Publicaciones relacionadas">
      <h2 className={styles.sectionTitle}>Publicaciones</h2>
      <FeedItemList
        type={FEED_ITEM_TYPE.news}
        items={news}
        showEmptyState={false}
        onOpenDiscussion={onOpenDiscussion}
        onEditNews={onEditNews}
      />
    </section>
  );
}
