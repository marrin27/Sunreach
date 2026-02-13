import { useMemo, useState } from "react";
import { Post } from "../Post";
import { PostDetailPanel } from "../PostDetailPanel";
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
  onOpenProfile,
  onReportToForum,
  canModerateForumContent = false,
}) {
  const status = resolvePostListStatus({ posts, isLoading, error });
  const shouldShowStatus =
    (status === POST_LIST_STATUS.empty && showEmptyState) ||
    status === POST_LIST_STATUS.loading ||
    status === POST_LIST_STATUS.error;
  const handleSelectPost =
    typeof onSelect === "function"
      ? onSelect
      : typeof onOpenDiscussion === "function"
      ? onOpenDiscussion
      : null;

  const [localSelectedPostId, setLocalSelectedPostId] = useState(null);

  const localSelectedPost = useMemo(
    () => posts.find((entry) => entry.id === localSelectedPostId) ?? null,
    [localSelectedPostId, posts]
  );

  if (localSelectedPost) {
    return (
      <PostDetailPanel
        post={localSelectedPost}
        onBack={() => setLocalSelectedPostId(null)}
        onOpenProfile={onOpenProfile}
      />
    );
  }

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
    <ul className={`${styles.postsList} ${className}`.trim()}>
      {posts.map((post) => (
        <li key={post.id} className={styles.postsListItem}>
          <Post
            post={post}
            onSelect={() => {
              if (handleSelectPost) {
                handleSelectPost(post);
                return;
              }

              setLocalSelectedPostId(post.id);
            }}
            onOpenDiscussion={onOpenDiscussion ? () => onOpenDiscussion(post) : undefined}
            onEditPost={onEditPost ? () => onEditPost(post) : undefined}
            onOpenProfile={onOpenProfile}
            onReportToForum={onReportToForum ? () => onReportToForum(post) : undefined}
            canModerateForumContent={canModerateForumContent}
          />
        </li>
      ))}
    </ul>
  );
}
