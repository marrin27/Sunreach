import FeedItemCommentComposer from "./FeedItemCommentComposer";
import { combineClassNames, resolveProfileForEntry } from "../hooks/threadUtils";
import baseStyles from "../FeedItemComments.module.css";
import threadStyles from "./FeedItemCommentThread.module.css";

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
    <div ref={isActive ? activeThreadContainerRef : null} className={threadStyles.commentInlineThread}>
      <div ref={isActive ? threadSentinelRef : null} className={threadStyles.threadSentinel} aria-hidden="true" />
      {replies.length ? (
        <ul className={threadStyles.commentReplyList}>
          {replies.map((reply) => {
            const replyProfile = resolveProfileForEntry(reply);
            const replyMediaItems = reply?.mediaItems ?? mapCommentMediaItems(reply);

            return (
              <li key={reply.id} className={threadStyles.commentReplyListItem}>
                <div className={combineClassNames(baseStyles.commentItem, threadStyles.commentReplyItem)}>
                  <button
                    type="button"
                    className={combineClassNames(baseStyles.commentAvatar, threadStyles.commentReplyAvatar, baseStyles.commentAvatarButton)}
                    onClick={(event) => {
                      event.stopPropagation();
                      onOpenProfile?.(replyProfile ?? reply);
                    }}
                    aria-label={`Abrir perfil de ${replyProfile?.displayName ?? reply.displayName ?? reply.handle ?? "la cuenta"}`}
                  >
                    {renderAvatar({
                      avatarUrl: replyProfile?.avatarUrl ?? reply.avatarUrl,
                      initials: replyProfile?.initials ?? reply.initials,
                      displayName: replyProfile?.displayName ?? reply.displayName,
                      handle: replyProfile?.handle ?? reply.handle,
                    })}
                  </button>
                  <div className={combineClassNames(baseStyles.commentBody, threadStyles.commentReplyBody)}>
                    {renderMeta(reply, replyProfile)}
                    <p className={baseStyles.commentText}>{reply.text}</p>
                    {renderMedia(replyMediaItems)}
                    {renderLink(reply, replyMediaItems)}
                    <div className={baseStyles.commentFooter}>
                      {renderReplyActions(comment.id, reply)}
                      {activeReplyTarget?.commentId === comment.id && activeReplyTarget?.replyId === reply.id ? (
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
        <p className={baseStyles.commentEmpty}>No hay respuestas aún</p>
      )}
    </div>
  );
}
