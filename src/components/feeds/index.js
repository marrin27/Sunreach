import NewsCard from "./news/NewsCard";
import OpinionCard from "./opinion/card/OpinionCard";
import styles from "./FeedItemList.module.css";

export { default as FeedItemCard, FEED_ITEM_TYPE } from "./feedCard/FeedItemCard";
export { default as FeedDetailPanel } from "./detailPanel/FeedDetailPanel";
export { default as NewsCard } from "./news/NewsCard";
export { default as NewsDetailPanel } from "./news/NewsDetailPanel";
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

  const CardComponent = type === "opinion" ? OpinionCard : NewsCard;

  return (
    <div className={styles.feedItemList}>
      {items.map((item) => (
        <CardComponent key={item.id} {...(type === "opinion" ? { opinion: item } : { news: item })} {...cardProps} />
      ))}
    </div>
  );
}
