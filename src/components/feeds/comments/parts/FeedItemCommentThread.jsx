import FeedItemCommentComposer from "./FeedItemCommentComposer";
import { combineClassNames, resolveProfileForEntry } from "../hooks/threadUtils";

import styles from "./FeedItemComments.module.css";

export default function FeedItemCommentThread({
  comment,
  replies,
  isActive,
  activeReplyTarget,
  activeThreadContainerRef,
  threadSentinelRef,
  onOpenProfile,
  renderAvatar,
  renderMeta,
  renderMedia,
  renderLink,
  renderReplyActions,
  replyDrafts,
  onReplyDraftChange,
  onReplyDraftSubmit,
  mapCommentMediaItems,
}) {
  return (
    <div ref={isActive ? activeThreadContainerRef : null} className={styles.commentInlineThread}>
      <div ref={isActive ? threadSentinelRef : null} className={styles.threadSentinel} aria-hidden="true" />
      {replies.length ? (
        <ul className={styles.commentReplyList}>
          {replies.map((reply) => {
            const replyProfile = resolveProfileForEntry(reply);
            const replyMediaItems = reply?.mediaItems ?? mapCommentMediaItems(reply);

            return (
              <li key={reply.id} className={styles.commentReplyListItem}>
                <div className={combineClassNames(styles.commentItem, styles.commentReplyItem)}>
                  <button
                    type="button"
                    className={combineClassNames(
                      styles.commentAvatar,
                      styles.commentReplyAvatar,
                      styles.commentAvatarButton
                    )}
                    onClick={(event) => {
                      event.stopPropagation();
                      onOpenProfile?.(replyProfile ?? reply);
                    }}
                    aria-label={`Abrir perfil de ${
                      replyProfile?.displayName ?? reply.displayName ?? reply.handle ?? "la cuenta"
                    }`}
                  >
                    {renderAvatar({
                      avatarUrl: replyProfile?.avatarUrl ?? reply.avatarUrl,
                      initials: replyProfile?.initials ?? reply.initials,
                      displayName: replyProfile?.displayName ?? reply.displayName,
                      handle: replyProfile?.handle ?? reply.handle,
                    })}
                  </button>
                  <div className={combineClassNames(styles.commentBody, styles.commentReplyBody)}>
                    {renderMeta(reply, replyProfile)}
                    <p className={styles.commentText}>{reply.text}</p>
                    {renderMedia(replyMediaItems)}
                    {renderLink(reply, replyMediaItems)}
                    <div className={styles.commentFooter}>
                      {renderReplyActions(comment.id, reply)}
                      {activeReplyTarget?.commentId === comment.id &&
                      activeReplyTarget?.replyId === reply.id ? (
                        <FeedItemCommentComposer
                          target={{ commentId: comment.id, replyId: reply.id }}
                          placeholder={`Responder a ${reply.displayName}...`}
                          value={replyDrafts[`${comment.id}-${reply.id}`] ?? ""}
                          onChange={onReplyDraftChange}
                          onSubmit={onReplyDraftSubmit}
                        />
                      ) : null}
                    </div>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      ) : (
        <p className={styles.commentEmpty}>No hay respuestas aún</p>
      )}
    </div>
  );
}
