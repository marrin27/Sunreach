import FeedItemCommentActionButton from "../FeedItemCommentActionButton/FeedItemCommentActionButton";
import { useI18n } from "../../../../../contexts/I18nContext";

import styles from "./FeedItemCommentToolbar.module.css";

/**
 * Renders reply and reaction controls for comments and replies.
 *
 * The toolbar builds the reply target shape consumed by `useFeedItemComments`
 * and delegates like/dislike rendering to the feed owner when a custom reaction
 * renderer is supplied.
 *
 * @param {Object} props - Toolbar props.
 * @param {Object} props.comment - Parent comment entity.
 * @param {Object} [props.reply] - Reply entity when rendering a nested reply toolbar.
 * @param {Object} props.reaction - Current reaction state for the target.
 * @param {number} [props.replyCount] - Number shown on top-level comment reply buttons.
 * @param {Function} props.isTargetReplied - Returns whether the current target was replied to locally.
 * @param {Function} props.onReply - Opens the reply composer for the target.
 * @param {Function} [props.renderReactionButtons] - Optional custom reaction button renderer.
 * @param {Function} [props.onLike] - Like handler.
 * @param {Function} [props.onDislike] - Dislike handler.
 * @returns {import("react").ReactElement} Comment action toolbar.
 */
export default function FeedItemCommentToolbar({
  comment,
  reply,
  reaction,
  replyCount,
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
      <FeedItemCommentActionButton
        className={reply ? styles.commentActionButtonIconOnly : ""}
        isActive={isActive}
        icon="fa-regular fa-comment-dots"
        activeIcon="fa-solid fa-comment-dots"
        count={reply ? undefined : replyCount}
        label={
          reply
            ? t("comments.replyToUser", { name: reply.displayName }, "Responder a {{name}}")
            : t("comments.replyPlaceholder", {}, "Responder a este comentario...")
        }
        title={reply ? t("comments.replyToUser", { name: reply.displayName }, "Responder a {{name}}") : undefined}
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
