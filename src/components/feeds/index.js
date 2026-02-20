import PostCard from "./post/PostCard";
import OpinionCard from "./opinion/card/OpinionCard";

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
    return <div>{loadingMessage}</div>;
  }

  if (error) {
    return <div>{error}</div>;
  }

  if (!Array.isArray(items) || items.length === 0) {
    return <div>{emptyMessage}</div>;
  }

  const CardComponent = type === "opinion" ? OpinionCard : PostCard;

  return (
    <>
      {items.map((item) => (
        <CardComponent key={item.id} {...(type === "opinion" ? { opinion: item } : { post: item })} {...cardProps} />
      ))}
    </>
  );
}
