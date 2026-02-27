import { FEED_ITEM_TYPE, FeedItemList } from "../../../../components/feeds";
import styles from "./PostResultsList.module.css";

export default function PostResultsList({
  posts,
  onOpenDiscussion,
  onEditPost,
}) {
  return (
    <section aria-label="Publicaciones relacionadas">
      <h2 className={styles.sectionTitle}>Publicaciones</h2>
      <FeedItemList
        type={FEED_ITEM_TYPE.post}
        items={posts}
        showEmptyState={false}
        onOpenDiscussion={onOpenDiscussion}
        onEditPost={onEditPost}
      />
    </section>
  );
}
