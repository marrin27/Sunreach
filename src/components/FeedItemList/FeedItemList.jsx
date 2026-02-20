import { useMemo } from "react";
import { FEED_ITEM_TYPE, PostCard, OpinionCard } from "../feeds";
import { PostProfileProvider } from "../../shared/contexts/PostProfileContext";
import { PostItemActionsProvider } from "../../shared/contexts/PostItemActionsContext";
import { OpinionProfileProvider } from "../../shared/contexts/OpinionProfileContext";
import styles from "./FeedItemList.module.css";
import {
  DEFAULT_FEED_ITEM_LIST_MESSAGES,
  FEED_ITEM_LIST_STATUS,
  resolveFeedItemListStatus,
} from "./FeedItemList.data";

const buildStatusMessage = ({ type, status, emptyMessage, loadingMessage, error }) => {
  const defaultMessages =
    DEFAULT_FEED_ITEM_LIST_MESSAGES[type] ?? DEFAULT_FEED_ITEM_LIST_MESSAGES[FEED_ITEM_TYPE.post];

  switch (status) {
    case FEED_ITEM_LIST_STATUS.loading:
      return loadingMessage ?? defaultMessages.loading;
    case FEED_ITEM_LIST_STATUS.error:
      return error;
    case FEED_ITEM_LIST_STATUS.empty:
      return emptyMessage ?? defaultMessages.empty;
    default:
      return "";
  }
};

export default function FeedItemList({
  type = FEED_ITEM_TYPE.post,
  items = [],
  className = "",
  isLoading = false,
  error = "",
  emptyMessage,
  loadingMessage,
  showEmptyState,
  onSelect,
  onOpenDiscussion,
  onEditPost,
  onReportToForum,
  canModerateForumContent = false,
}) {
  const normalizedItems = useMemo(
    () => (Array.isArray(items) ? items.filter(Boolean) : []),
    [items]
  );
  const shouldRenderEmptyState =
    typeof showEmptyState === "boolean"
      ? showEmptyState
      : type === FEED_ITEM_TYPE.post;

  const postItemActionsValue = useMemo(
    () => ({
      onSelect,
      onOpenDiscussion,
      onEditPost,
      onReportToForum,
      canModerateForumContent,
    }),
    [
      onSelect,
      onOpenDiscussion,
      onEditPost,
      onReportToForum,
      canModerateForumContent,
    ]
  );

  const status = resolveFeedItemListStatus({
    items: normalizedItems,
    isLoading,
    error,
  });
  const shouldShowStatus =
    (status === FEED_ITEM_LIST_STATUS.empty && shouldRenderEmptyState) ||
    status === FEED_ITEM_LIST_STATUS.loading ||
    status === FEED_ITEM_LIST_STATUS.error;

  if (shouldShowStatus) {
    const statusMessage = buildStatusMessage({
      type,
      status,
      emptyMessage,
      loadingMessage,
      error,
    });

    if (!statusMessage) return null;

    return (
      <div
        className={`${styles.status} ${
          status === FEED_ITEM_LIST_STATUS.error ? styles.statusError : ""
        }`.trim()}
        role={status === FEED_ITEM_LIST_STATUS.error ? "alert" : undefined}
      >
        {statusMessage}
      </div>
    );
  }

  const list = (
    <ul className={`${styles.itemsList} ${className}`.trim()}>
      {normalizedItems.map((item) => (
        <li key={item.id} className={styles.itemsListItem}>
          {type === FEED_ITEM_TYPE.opinion ? (
            <OpinionCard
              opinion={item}
              onSelect={onSelect}
              onReportToForum={onReportToForum}
              canModerateForumContent={canModerateForumContent}
            />
          ) : (
            <PostCard
              post={item}
              onSelect={onSelect}
              onReportToForum={onReportToForum}
              canModerateForumContent={canModerateForumContent}
            />
          )}
        </li>
      ))}
    </ul>
  );

  if (type === FEED_ITEM_TYPE.opinion) {
    return <OpinionProfileProvider>{list}</OpinionProfileProvider>;
  }

  return (
    <PostProfileProvider>
      <PostItemActionsProvider value={postItemActionsValue}>{list}</PostItemActionsProvider>
    </PostProfileProvider>
  );
}
