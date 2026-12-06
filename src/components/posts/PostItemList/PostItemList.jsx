import NewsCard from "../news/NewsCard";
import OpinionCard from "../opinion/card/OpinionCard";
import EmptyState from "@/components/feedback/EmptyState";
import styles from "./PostItemList.module.css";
import { useI18n } from "@/i18n/I18nContext";

/**
 * Exported frontend helper for PostItemList.
 * @returns {*} Module-specific result.
 */
export default function PostItemList({
  type,
  items,
  isLoading = false,
  error = "",
  loadingMessage = "",
  emptyMessage = "",
  emptyDescription = "",
  emptyIcon,
  emptyIconLabel,
  emptyActionLabel,
  onEmptyAction,
  postBehaviorContract = null,
  className = "",
  onEditNews,
  onOpenProfile,
  onReportToForum,
  canModerateForumContent = false,
}) {
  const { t } = useI18n();
  const resolvedLoadingMessage = loadingMessage || t("messages.loadingContent", {}, "Loading content...");
  const resolvedEmptyMessage = emptyMessage || t("messages.noContent", {}, "No content available.");

  if (isLoading) {
    return <div className={styles.statusMessage}>{resolvedLoadingMessage}</div>;
  }

  if (error) {
    return <div className={styles.statusMessage}>{error}</div>;
  }

  if (!Array.isArray(items) || items.length === 0) {
    const hasCta = Boolean(emptyActionLabel) && typeof onEmptyAction === "function";
    return (
      <EmptyState
        icon={emptyIcon}
        iconLabel={emptyIconLabel}
        title={resolvedEmptyMessage}
        description={emptyDescription}
        actionLabel={hasCta ? emptyActionLabel : undefined}
        onAction={hasCta ? onEmptyAction : undefined}
      />
    );
  }

  const CardComponent = type === "opinion" ? OpinionCard : NewsCard;
  const resolvedCardProps = {
    className,
    onEditNews,
    onOpenProfile,
    onReportToForum,
    canModerateForumContent,
    postBehaviorContract,
  };

  return (
    <div className={styles.postItemList}>
      {items.map((item) => (
        <CardComponent
          key={item.id}
          {...(type === "opinion" ? { opinion: item } : { news: item })}
          {...resolvedCardProps}
        />
      ))}
    </div>
  );
}
