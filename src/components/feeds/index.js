import PostCard from "./post/PostCard";
import OpinionCard from "./opinion/card/OpinionCard";
import styles from "./FeedItemList.module.css";

export { default as FeedItemCard, FEED_ITEM_TYPE } from "./feedCard/FeedItemCard";
export { default as FeedDetailPanel } from "./detailPanel/FeedDetailPanel";
export { default as PostCard } from "./post/PostCard";
export { default as PostDetailPanel } from "./post/PostDetailPanel";
export { default as OpinionCard } from "./opinion/card/OpinionCard";
export { default as OpinionDetailPanel } from "./opinion/detailPanel/OpinionDetailPanel";
export { default as FeedMediaViewer } from "./media/FeedMediaViewer";
export { default as FeedVideoPlayer } from "./media/FeedVideoPlayer";
export * from "./actions/actionsFactory";

export function FeedItemList({
  type,
  items,
  isLoading = false,
  error = "",
  loadingMessage = "Cargando contenido...",
  emptyMessage = "No hay contenido disponible.",
  ...cardProps
}) {
  if (isLoading) {
    return <div className={styles.statusMessage}>{loadingMessage}</div>;
  }

  if (error) {
    return <div className={styles.statusMessage}>{error}</div>;
  }

  if (!Array.isArray(items) || items.length === 0) {
    return <div className={styles.statusMessage}>{emptyMessage}</div>;
  }

  const CardComponent = type === "opinion" ? OpinionCard : PostCard;

  return (
    <div className={styles.feedItemList}>
      {items.map((item) => (
        <CardComponent key={item.id} {...(type === "opinion" ? { opinion: item } : { post: item })} {...cardProps} />
      ))}
    </div>
  );
}
