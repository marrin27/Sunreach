import PostCommentActionButton from "@/components/posts/shared/PostCommentActionButton/PostCommentActionButton";
import { useI18n } from "@/i18n/I18nContext";

import styles from "./PostCommentToolbar.module.css";

/**
 * Renders reply and reaction controls for comments and replies.
 *
 * The toolbar builds the reply target shape consumed by `usePostComments`
 * and delegates like/dislike rendering to the post owner when a custom reaction
 * renderer is supplied.
 *
 * @param {Object} props - Toolbar props.
 * @param {Object} props.comment - Parent comment entity.
 * @param {Object} [props.reply] - Reply entity when rendering a nested reply toolbar.
 * @param {Object} props.reaction - Current reaction state for the target.
 * @param {number} [props.replyCount] - Number shown on top-level comment reply buttons.
 * @param {boolean} [props.hasMoreReplies=false] - Whether the backend has replies not loaded yet; the count then shows a "+".
 * @param {Function} props.isTargetReplied - Returns whether the current target was replied to locally.
 * @param {Function} props.onReply - Opens the reply composer for the target.
 * @param {Function} [props.renderReactionButtons] - Optional custom reaction button renderer.
 * @param {Function} [props.onLike] - Like handler.
 * @param {Function} [props.onDislike] - Dislike handler.
 * @returns {import("react").ReactElement} Comment action toolbar.
 */
export default function PostCommentToolbar({
  comment,
  reply,
  reaction,
  replyCount,
  hasMoreReplies = false,
  isTargetReplied,
  onReply,
  renderReactionButtons,
  onLike,
  onDislike,
}) {
  const { t } = useI18n();
  const target = reply ? { commentId: comment.id, replyId: reply.id } : { commentId: comment.id };
  const isActive = isTargetReplied(target);

  return (
    <div className={styles.commentActions}>
      <PostCommentActionButton
        className={reply ? styles.commentActionButtonIconOnly : ""}
        isActive={isActive}
        icon="fa-regular fa-comment-dots"
        activeIcon="fa-solid fa-comment-dots"
        count={reply ? undefined : replyCount}
        countSuffix={!reply && hasMoreReplies ? "+" : ""}
        label={
          reply
            ? t("comments.replyToUser", { name: reply.displayName }, "Reply to {{name}}")
            : t("comments.replyPlaceholder", {}, "Reply to this comment...")
        }
        title={reply ? t("comments.replyToUser", { name: reply.displayName }, "Reply to {{name}}") : undefined}
        showCount={!reply}
        onClick={(event) => {
          event.stopPropagation();
          onReply(target);
        }}
        onKeyDown={(event) => event.stopPropagation()}
      />
      {typeof renderReactionButtons === "function"
        ? renderReactionButtons({
            reaction,
            onLike: (event) => {
              event.stopPropagation();
              onLike?.();
            },
            onDislike: (event) => {
              event.stopPropagation();
              onDislike?.();
            },
          })
        : null}
    </div>
  );
}
