import { useMemo } from "react";
import { Post } from "../Post";
import { PostProfileProvider } from "../../shared/contexts/PostProfileContext";
import { PostItemActionsProvider } from "../../shared/contexts/PostItemActionsContext";
import styles from "./PostList.module.css";
import {
  DEFAULT_POST_LIST_MESSAGES,
  POST_LIST_STATUS,
  resolvePostListStatus,
} from "./PostList.data";

const buildStatusMessage = ({ status, emptyMessage, loadingMessage, error }) => {
  switch (status) {
    case POST_LIST_STATUS.loading:
      return loadingMessage ?? DEFAULT_POST_LIST_MESSAGES.loading;
    case POST_LIST_STATUS.error:
      return error;
    case POST_LIST_STATUS.empty:
      return emptyMessage ?? DEFAULT_POST_LIST_MESSAGES.empty;
    default:
      return "";
  }
};

export default function PostList({
  posts = [],
  className = "",
  isLoading = false,
  error = "",
  emptyMessage,
  loadingMessage,
  showEmptyState = true,
  onSelect,
  onOpenDiscussion,
  onEditPost,
  onReportToForum,
  canModerateForumContent = false,
}) {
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
  const status = resolvePostListStatus({ posts, isLoading, error });
  const shouldShowStatus =
    (status === POST_LIST_STATUS.empty && showEmptyState) ||
    status === POST_LIST_STATUS.loading ||
    status === POST_LIST_STATUS.error;
  if (shouldShowStatus) {
    const statusMessage = buildStatusMessage({
      status,
      emptyMessage,
      loadingMessage,
      error,
    });

    if (!statusMessage) return null;

    return (
      <div
        className={`${styles.status} ${
          status === POST_LIST_STATUS.error ? styles.statusError : ""
        }`.trim()}
        role={status === POST_LIST_STATUS.error ? "alert" : undefined}
      >
        {statusMessage}
      </div>
    );
  }

  return (
    <PostProfileProvider>
      <PostItemActionsProvider value={postItemActionsValue}>
        <ul className={`${styles.postsList} ${className}`.trim()}>
          {posts.map((post) => (
            <li key={post.id} className={styles.postsListItem}>
              <Post post={post} />
            </li>
          ))}
        </ul>
      </PostItemActionsProvider>
    </PostProfileProvider>
  );
}
