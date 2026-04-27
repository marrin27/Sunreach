import NewsCard from "./news/NewsCard";
import OpinionCard from "./opinion/card/OpinionCard";
import styles from "./FeedItemList.module.css";
import { useI18n } from "../../shared/contexts/I18nContext";

export { default as FeedItemCard, FEED_ITEM_TYPE } from "./feedCard/FeedItemCard";
export { default as FeedDetailPanel } from "./detailPanel/FeedDetailPanel";
export { default as NewsCard } from "./news/NewsCard";
export { default as NewsDetailPanel } from "./news/NewsDetailPanel";
export { default as OpinionCard } from "./opinion/card/OpinionCard";
export { default as OpinionDetailPanel } from "./opinion/detailPanel/OpinionDetailPanel";
export { default as FeedMediaViewer } from "./media/FeedMediaViewer";
export { default as FeedVideoPlayer } from "./media/FeedVideoPlayer";
export * from "./actions/actionsFactory";

const LEGACY_CARD_PROP_KEYS = new Set([
  "onSelect",
  "onOpenDiscussion",
]);

const PASSTHROUGH_CARD_PROP_KEYS = new Set([
  "className",
  "onEditNews",
  "onOpenProfile",
  "onReportToForum",
  "canModerateForumContent",
]);

function warnLegacyFeedProps(legacyProps) {
  if (process.env.NODE_ENV === "production") return;
  const keys = Object.keys(legacyProps);
  if (!keys.length) return;

  // eslint-disable-next-line no-console
  console.warn(
    `FeedItemList received legacy semantic props (${keys.join(", ")}). ` +
      "Use feedBehaviorContract/adapters instead; legacy props are ignored when a contract is present."
  );
}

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
  ...legacyCardProps
}) {
  const { t } = useI18n();
  const resolvedLoadingMessage = loadingMessage || t("messages.loadingContent", {}, "Cargando contenido...");
  const resolvedEmptyMessage = emptyMessage || t("messages.noContent", {}, "No hay contenido disponible.");
  const legacySemanticProps = {};
  const passthroughProps = {};

  Object.entries(legacyCardProps).forEach(([key, value]) => {
    if (LEGACY_CARD_PROP_KEYS.has(key)) {
      legacySemanticProps[key] = value;
      return;
    }

    if (PASSTHROUGH_CARD_PROP_KEYS.has(key)) {
      passthroughProps[key] = value;
    }
  });

  warnLegacyFeedProps(legacySemanticProps);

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
    ...passthroughProps,
    className,
    onEditNews,
    onOpenProfile,
    onReportToForum,
    canModerateForumContent,
    feedBehaviorContract,
    ...(!feedBehaviorContract ? legacySemanticProps : {}),
  };

  return (
    <div className={styles.feedItemList}>
      {items.map((item) => (
        <CardComponent key={item.id} {...(type === "opinion" ? { opinion: item } : { news: item })} {...resolvedCardProps} />
      ))}
    </div>
  );
}
