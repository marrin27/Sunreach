import NewsCard from "./news/NewsCard";
import OpinionCard from "./opinion/card/OpinionCard";
import styles from "./FeedItemList.module.css";
import { useI18n } from "../../contexts/I18nContext";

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
  loadingMessage = "",
  emptyMessage = "",
  feedBehaviorContract = null,
  className = "",
  onEditNews,
  onOpenProfile,
  onReportToForum,
  canModerateForumContent = false,
}) {
  const { t } = useI18n();
  const resolvedLoadingMessage = loadingMessage || t("messages.loadingContent", {}, "Cargando contenido...");
  const resolvedEmptyMessage = emptyMessage || t("messages.noContent", {}, "No hay contenido disponible.");

  if (isLoading) {
    return <div className={styles.statusMessage}>{resolvedLoadingMessage}</div>;
  }

  if (error) {
    return <div className={styles.statusMessage}>{error}</div>;
  }

  if (!Array.isArray(items) || items.length === 0) {
    return <div className={styles.statusMessage}>{resolvedEmptyMessage}</div>;
  }

  const CardComponent = type === "opinion" ? OpinionCard : NewsCard;
  const resolvedCardProps = {
    className,
    onEditNews,
    onOpenProfile,
    onReportToForum,
    canModerateForumContent,
    feedBehaviorContract,
  };

  return (
    <div className={styles.feedItemList}>
      {items.map((item) => (
        <CardComponent key={item.id} {...(type === "opinion" ? { opinion: item } : { news: item })} {...resolvedCardProps} />
      ))}
    </div>
  );
}
