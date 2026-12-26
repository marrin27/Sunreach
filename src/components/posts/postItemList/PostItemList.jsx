import NewsCard from "../news/NewsCard";
import OpinionCard from "../opinion/card/OpinionCard";
import EmptyState from "@/components/feedback/EmptyState";
import LoadMoreButton from "@/components/buttons/LoadMoreButton";
import styles from "./postItemList.module.css";
import { useI18n } from "@/i18n/I18nContext";

/**
 * Renders a list of news or opinion cards with loading, error and empty states.
 *
 * When `loadMore` is given and the backend reports another page, a "show more"
 * button is rendered below the cards, inside the same root element, so a parent
 * that lays out its children in a row cannot place the button beside the list.
 *
 * @param {Object} props
 * @param {{hasMore: boolean, isLoading: boolean, error: *, onLoadMore: Function, label?: string}|null} [props.loadMore]
 * Explicit pagination control for the next page of `items`.
 * @returns {import("react").ReactElement} Post list.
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
  loadMore = null,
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

  const showLoadMore = Boolean(loadMore) && (loadMore.hasMore || Boolean(loadMore.error));

  return (
    <div className={styles.postItemList}>
      {items.map((item) => (
        <CardComponent
          key={item.id}
          {...(type === "opinion" ? { opinion: item } : { news: item })}
          {...resolvedCardProps}
        />
      ))}
      {showLoadMore ? (
        <LoadMoreButton
          label={loadMore.label ?? t("ui.loadMorePosts", {}, "Show more posts")}
          isLoading={loadMore.isLoading}
          error={loadMore.error}
          onClick={loadMore.onLoadMore}
        />
      ) : null}
    </div>
  );
}
