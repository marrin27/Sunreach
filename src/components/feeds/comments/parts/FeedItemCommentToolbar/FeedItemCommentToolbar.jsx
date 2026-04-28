import FeedItemCommentActionButton from "../FeedItemCommentActionButton/FeedItemCommentActionButton";
import { useI18n } from "../../../../../shared/contexts/I18nContext";

import styles from "./FeedItemCommentToolbar.module.css";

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
