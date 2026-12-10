import PostCommentComposer from "../PostCommentComposer/PostCommentComposer";
import LoadMoreButton from "@/components/pagination/LoadMoreButton";
import { useI18n } from "@/i18n/I18nContext";
import { usePostThread } from "../../context/PostThreadContext";
import { combineClassNames, resolveUserForEntry } from "../../hooks/threadUtils";
import MentionText from "@/components/richText/MentionText";
import threadStyles from "./PostCommentThread.module.css";

/**
 * Renders the reply thread for the currently selected comment.
 *
 * The parent supplies render delegates for avatar, metadata, media, links, and
 * actions so this part keeps thread layout local without importing post-level
 * rendering details from sibling modules.
 *
 * @param {Object} props - Thread props.
 * @param {Object} props.comment - Parent comment for the reply thread.
 * @param {Array<Object>} props.replies - Replies to render.
 * @param {boolean} props.isActive - Whether this thread is the active inline thread.
 * @param {Object|null} props.activeReplyTarget - Current reply composer target.
 * @param {import("react").RefObject<HTMLElement>} props.activeThreadContainerRef - Ref used by thread notice calculations.
 * @param {import("react").RefObject<HTMLElement>} props.threadSentinelRef - Ref for the scroll sentinel element.
 * @param {import("react").RefObject<HTMLElement>} [props.replyPaginationSentinelRef] - Ref for loading the next reply page.
 * @param {Function} [props.onOpenProfile] - Profile navigation callback.
 * @param {Function} props.renderAvatar - Avatar render delegate.
 * @param {Function} props.renderMeta - Metadata render delegate.
 * @param {Function} props.renderMedia - Media render delegate.
 * @param {Function} props.renderLink - Link-preview render delegate.
 * @param {Function} props.renderReplyActions - Reply toolbar render delegate.
 * @param {Object} props.replyDrafts - Reply draft values keyed by target key.
 * @param {Function} props.onReplyDraftChange - Draft update handler.
 * @param {Function} props.onReplyDraftSubmit - Draft submit handler.
 * @param {Function} props.mapCommentMediaItems - Media normalization helper.
 * @returns {import("react").ReactElement} Active reply-thread block.
 */
export default function PostCommentThread({
  comment,
  replies,
  isActive,
  activeReplyTarget,
  activeThreadContainerRef,
  threadSentinelRef,
  replyPaginationSentinelRef,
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
  const threadContext = usePostThread();
  const repliesLoadMore = isActive ? threadContext?.repliesLoadMore : null;
  
  return (
    <div ref={isActive ? activeThreadContainerRef : null} className={threadStyles.commentInlineThread}>
      <div ref={isActive ? threadSentinelRef : null} className={threadStyles.threadSentinel} aria-hidden="true" />
      {replies.length ? (
        <ul className={threadStyles.commentReplyList}>
          {replies.map((reply) => {
            const replyUser = resolveUserForEntry(reply);
            const replyMediaItems = reply?.mediaItems ?? mapCommentMediaItems(reply);

            return (
              <li
                key={reply.id}
                className={threadStyles.commentReplyListItem}
                data-reply-id={reply.id}
              >
                <div className={threadStyles.commentReplyItem}>
                  <button
                    type="button"
                    className={combineClassNames(threadStyles.commentReplyAvatar, threadStyles.commentReplyAvatarButton)}
                    onClick={(event) => {
                      event.stopPropagation();
                      onOpenProfile?.(replyUser ?? reply);
                    }}
                    aria-label={`Open profile of ${replyUser?.displayName ?? reply.displayName ?? reply.handle ?? "the account"}`}
                  >
                    {renderAvatar({
                      avatarUrl: replyUser?.avatarUrl ?? reply.avatarUrl,
                      displayName: replyUser?.displayName ?? reply.displayName,
                      handle: replyUser?.handle ?? reply.handle,
                    })}
                  </button>
                  <div className={threadStyles.commentReplyBody}>
                    {renderMeta(reply, replyUser)}
                    <p className={threadStyles.commentReplyText}><MentionText text={reply.text} onOpenProfile={onOpenProfile} /></p>
                    {renderMedia(replyMediaItems)}
                    {renderLink(reply, replyMediaItems)}
                    <div className={threadStyles.commentReplyFooter}>
                      {renderReplyActions(comment.id, reply)}
                      {activeReplyTarget?.commentId === comment.id && activeReplyTarget?.replyId === reply.id ? (
                        <PostCommentComposer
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
        <p className={threadStyles.commentReplyEmpty}>{t('comments.noRepliesYet', {}, 'No replies yet')}</p>
      )}
      <div ref={replyPaginationSentinelRef} className={threadStyles.replyPaginationSentinel} aria-hidden="true" />
      {repliesLoadMore && (repliesLoadMore.hasMore || repliesLoadMore.error) ? (
        <LoadMoreButton
          label={t('comments.loadMoreReplies', {}, 'Show more replies')}
          isLoading={repliesLoadMore.isLoading}
          error={repliesLoadMore.error}
          onClick={repliesLoadMore.onLoadMore}
        />
      ) : null}
    </div>
  );
}
