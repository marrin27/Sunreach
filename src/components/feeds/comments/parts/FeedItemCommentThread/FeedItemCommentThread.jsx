import FeedItemCommentComposer from "../FeedItemCommentComposer/FeedItemCommentComposer";
import { useI18n } from "../../../../../shared/contexts/I18nContext";
import { combineClassNames, resolveProfileForEntry } from "../../hooks/threadUtils";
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
  const { t } = useI18n();
  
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
                <div className={threadStyles.commentReplyItem}>
                  <button
                    type="button"
                    className={combineClassNames(threadStyles.commentReplyAvatar, threadStyles.commentReplyAvatarButton)}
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
                  <div className={threadStyles.commentReplyBody}>
                    {renderMeta(reply, replyProfile)}
                    <p className={threadStyles.commentReplyText}>{reply.text}</p>
                    {renderMedia(replyMediaItems)}
                    {renderLink(reply, replyMediaItems)}
                    <div className={threadStyles.commentReplyFooter}>
                      {renderReplyActions(comment.id, reply)}
                      {activeReplyTarget?.commentId === comment.id && activeReplyTarget?.replyId === reply.id ? (
                        <FeedItemCommentComposer
                          target={{ commentId: comment.id, replyId: reply.id }}
                          placeholder={t('comments.replyToUserPlaceholder', { name: reply.displayName }, `Responder a ${reply.displayName}...`)}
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
        <p className={threadStyles.commentReplyEmpty}>{t('comments.noRepliesYet', {}, 'No hay respuestas aún')}</p>
      )}
    </div>
  );
}
