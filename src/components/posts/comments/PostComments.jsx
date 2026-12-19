import { useEffect, useMemo, useRef } from "react";
import { useI18n } from "@/i18n/I18nContext";
import { usePostProfileAction } from "@/components/posts/contexts";
import { PostThreadProvider, usePostThread } from "@/components/posts/comments/context/PostThreadContext";
import LoadMoreButton from "@/components/buttons/LoadMoreButton";
import ContextNoticeBar from "../../bars/ContextNoticeBar";
import PostCommentComposer from "./parts/PostCommentComposer/PostCommentComposer";
import PostCommentThread from "./parts/PostCommentThread/PostCommentThread";
import PostCommentToolbar from "./parts/PostCommentToolbar/PostCommentToolbar";
import CommentAvatar from "./parts/PostCommentAvatar/PostCommentAvatar";
import { renderCommentLink, renderCommentMedia, renderCommentMeta } from "./commentRenderers";
import { usePostComments } from "./hooks/usePostComments";
import {
  combineClassNames,
  getScrollParent,
  mapCommentMediaItems,
  parseMarginOffsets,
  resolveUserForEntry,
} from "./hooks/threadUtils";

import MentionText from "@/components/texts/MentionText";
import styles from "./PostComments.module.css";

/**
 * Renders the comment list and owns the DOM behavior around active reply threads.
 *
 * This component bridges three sources of state: direct props from post cards,
 * optional `PostThreadContext` values from detail panels, and local transient
 * state from `usePostComments`. It also reports thread notice visibility to
 * the parent detail panel without forcing scroll progress through React state.
 *
 * @param {Object} props - Comment list props.
 * @param {Array<Object>} [props.comments=[]] - Comment entities attached to the post item.
 * @param {string|null} [props.selectedCommentId] - Controlled selected comment id.
 * @param {Object|null} [props.selectedComment] - Controlled selected comment snapshot.
 * @param {Array<Object>} [props.selectedReplies=[]] - Controlled replies for the selected comment.
 * @param {Function} [props.onSelectComment] - Called when the active comment thread changes.
 * @param {Function} [props.onReplySelect] - Called when a reply composer target opens.
 * @param {Function} [props.onOpenProfile] - Profile navigation callback.
 * @param {Object} [props.commentReactions] - Comment reaction state keyed by comment id.
 * @param {Object} [props.replyReactions] - Reply reaction state keyed by comment id and reply id.
 * @param {Function} [props.onThreadNoticeChange] - Reports whether the active thread notice should show.
 * @param {Function} [props.onThreadNoticeVisuals] - Reports scroll-derived notice CSS variables.
 * @param {import("react").RefObject<HTMLElement>} [props.paginationSentinelRef] - Sentinel for loading older parent comments.
 * @param {import("react").RefObject<HTMLElement>} [props.replyPaginationSentinelRef] - Sentinel for loading more replies in the active thread.
 * @param {Object|null} [props.threadNotice] - Current thread notice payload.
 * @param {Function} [props.onDismissThreadNotice] - Closes the active thread notice.
 * @param {HTMLElement|null} [props.visibilityRoot] - Explicit scroll root for notice calculations.
 * @param {import("react").RefObject<HTMLElement>} [props.visibilityRootRef] - Scroll root ref fallback.
 * @param {string} [props.visibilityRootMargin="-72px 0px 0px 0px"] - Root-margin style offsets for notice visibility.
 * @param {"default"|"compact"} [props.variant="default"] - Visual density variant.
 * @returns {import("react").ReactElement} Comment list with optional active reply thread.
 */
function PostCommentsContent({
  comments = [],
  selectedCommentId: selectedCommentIdProp,
  selectedComment: selectedCommentProp,
  selectedReplies: selectedRepliesProp = [],
  onSelectComment: onSelectCommentProp,
  onReplySelect: onReplySelectProp,
  onOpenProfile,
  commentReactions: commentReactionsProp,
  replyReactions: replyReactionsProp,
  onCommentLike: onCommentLikeProp,
  onCommentDislike: onCommentDislikeProp,
  onReplyLike: onReplyLikeProp,
  onReplyDislike: onReplyDislikeProp,
  renderReactionButtons: renderReactionButtonsProp,
  onThreadNoticeChange,
  onThreadNoticeVisuals,
  paginationSentinelRef,
  replyPaginationSentinelRef,
  threadNotice,
  onDismissThreadNotice,
  visibilityRoot,
  visibilityRootRef,
  visibilityRootMargin = "-72px 0px 0px 0px",
  variant = "default",
}) {
  const threadContext = usePostThread();
  const { t } = useI18n();
  const selectedCommentId = selectedCommentIdProp ?? threadContext?.selectedCommentId;
  const selectedComment = selectedCommentProp ?? threadContext?.selectedComment;
  const selectedReplies = selectedRepliesProp ?? threadContext?.selectedReplies;
  const onSelectComment = onSelectCommentProp ?? threadContext?.onSelectComment;
  const onReplySelect = onReplySelectProp ?? threadContext?.onReplySelect;
  const commentReactions = commentReactionsProp ?? threadContext?.commentReactions ?? {};
  const replyReactions = replyReactionsProp ?? threadContext?.replyReactions ?? {};
  const onCommentLike = onCommentLikeProp ?? threadContext?.onCommentLike;
  const onCommentDislike = onCommentDislikeProp ?? threadContext?.onCommentDislike;
  const onReplyLike = onReplyLikeProp ?? threadContext?.onReplyLike;
  const onReplyDislike = onReplyDislikeProp ?? threadContext?.onReplyDislike;
  const renderReactionButtons = renderReactionButtonsProp ?? threadContext?.renderReactionButtons;
  const parentCommentsLoadMore = threadContext?.parentCommentsLoadMore;

  const contextOpenProfile = usePostProfileAction();
  const resolvedOpenProfile = onOpenProfile ?? contextOpenProfile;

  const {
    activeComment,
    activeCommentId,
    activeReplyTarget,
    activeThreadReplies,
    getRepliesForComment,
    handleCommentSelect,
    handleOpenReplyComposer,
    handleReplyDraftChange,
    handleReplyDraftSubmit,
    isTargetReplied,
    normalizedComments,
    normalizedSelectedReplies,
    replyDrafts,
    setActiveReplyTarget,
  } = usePostComments({
    comments,
    selectedComment,
    selectedCommentId,
    selectedReplies,
    onSelectComment,
    onReplySelect,
  });

  const activeCommentRef = useRef(null);
  const activeThreadContainerRef = useRef(null);
  const threadSentinelRef = useRef(null);
  const noticeStateRef = useRef("hide");
  const inlineNoticeRef = useRef(null);

  const isCompact = variant === "compact";
  const listSectionClassName = [
    styles.commentsSection,
    styles.commentListSection,
    isCompact ? styles.commentsSectionCompact : "",
  ]
    .filter(Boolean)
    .join(" ");

  const marginOffsets = useMemo(() => parseMarginOffsets(visibilityRootMargin), [visibilityRootMargin]);

  useEffect(() => {
    const handleEsc = (event) => {
      if (event.key !== "Escape") return;
      // Escape closes transient inline state only; the comment data and external
      // thread context stay untouched so route-backed selections can recover.
      if (activeCommentId) onSelectComment?.(null);
      if (activeReplyTarget) setActiveReplyTarget(null);
    };

    window.addEventListener("keydown", handleEsc);
    return () => window.removeEventListener("keydown", handleEsc);
  }, [activeCommentId, activeReplyTarget, onSelectComment, setActiveReplyTarget]);

  useEffect(() => {
    if (!activeCommentId || !activeThreadReplies.length) {
      onThreadNoticeChange?.(null);
      return;
    }

    const rootEl = visibilityRoot ?? visibilityRootRef?.current ?? null;
    const isScrollable = (el) => {
      if (!el || el === window) return el === window;
      const style = getComputedStyle(el);
      const canScroll = /(auto|scroll|overlay)/.test(style.overflowY);
      return canScroll && el.scrollHeight - el.clientHeight > 1;
    };

    // Prefer the explicit view scroll root, but fall back to the closest
    // scrollable ancestor so the same comment list works inside cards and detail panels.
    const baseNode = activeCommentRef.current ?? activeThreadContainerRef.current ?? rootEl;
    const scrollTarget = rootEl && isScrollable(rootEl) ? rootEl : getScrollParent(baseNode);

    const getViewportBounds = () => {
      if (scrollTarget === window) return { top: 0, bottom: window.innerHeight };
      const r = scrollTarget.getBoundingClientRect();
      return { top: r.top, bottom: r.bottom };
    };

    const update = () => {
      const commentEl = activeCommentRef.current;
      const threadEl = activeThreadContainerRef.current;
      if (!commentEl || !threadEl) {
        onThreadNoticeVisuals?.({ docked: false, progress: 0, dockY: 0, interactive: false });
        if (noticeStateRef.current !== "hide") {
          noticeStateRef.current = "hide";
          onThreadNoticeChange?.(null);
        }
        return;
      }

      const { top, bottom } = getViewportBounds();
      const adjustedTop = top - marginOffsets.top;
      const adjustedBottom = bottom + marginOffsets.bottom;
      const commentRect = commentEl.getBoundingClientRect();
      const threadRect = threadEl.getBoundingClientRect();

      const clamp01 = (x) => Math.max(0, Math.min(1, x));
      const easeOutCubic = (t) => 1 - Math.pow(1 - t, 3);
      const dist = commentRect.bottom - adjustedTop;
      // Start transitioning the inline notice before the selected comment fully
      // leaves the viewport. This keeps the thread context visible during scroll.
      const rawP = (260 - dist) / 260;
      const progress = easeOutCubic(clamp01(rawP));
      const docked = commentRect.bottom <= adjustedTop - 4;
      // Keep a small in-flow gap while the notice hands off to the docked bar;
      // otherwise the replies jump vertically at the moment of docking.
      const gapT = docked ? clamp01((dist + 60) / 20) : progress;
      const gapProgress = docked ? 0.5 + 0.5 * gapT : gapT;

      if (inlineNoticeRef.current) {
        inlineNoticeRef.current.style.setProperty("--thread-notice-progress", String(progress));
        inlineNoticeRef.current.style.setProperty("--thread-notice-gap-progress", String(gapProgress));
        inlineNoticeRef.current.dataset.visible = progress > 0.01 ? "true" : "false";
      }
      threadEl.style.setProperty("--thread-notice-gap", `${4 * gapProgress}px`);

      // Report visual values upward instead of mutating parent React state on
      // every scroll tick; the detail panel batches these into CSS variables.
      onThreadNoticeVisuals?.({
        docked,
        progress,
        dockY: -12 * (1 - progress),
        interactive: progress > 0.92 && dist <= 8,
      });

      const isThreadVisible = threadRect.bottom > adjustedTop + 4 && threadRect.top < adjustedBottom - 4;
      // Hysteresis avoids flicker around the threshold when sub-pixel scroll
      // positions bounce between adjacent frames.
      const nextNoticeState = isThreadVisible ? (progress >= 0.08 ? "show" : progress <= 0.02 ? "hide" : noticeStateRef.current) : "hide";
      if (nextNoticeState === noticeStateRef.current) return;

      noticeStateRef.current = nextNoticeState;
      if (nextNoticeState === "show") {
        onThreadNoticeChange?.({ commentId: activeCommentId, displayName: activeComment?.displayName });
      } else {
        onThreadNoticeChange?.(null);
      }
    };

    let queuedFrame = null;
    const scheduleUpdate = () => {
      if (queuedFrame) return;
      // Scroll can fire faster than paint. One RAF per frame is enough for the
      // CSS variable updates and avoids React-side scroll jitter.
      queuedFrame = requestAnimationFrame(() => {
        queuedFrame = null;
        update();
      });
    };

    const raf = requestAnimationFrame(update);
    if (scrollTarget === window) {
      window.addEventListener("scroll", scheduleUpdate, { passive: true });
    } else {
      scrollTarget.addEventListener("scroll", scheduleUpdate, { passive: true });
    }
    window.addEventListener("resize", scheduleUpdate);

    return () => {
      cancelAnimationFrame(raf);
      if (queuedFrame) cancelAnimationFrame(queuedFrame);
      if (scrollTarget === window) {
        window.removeEventListener("scroll", scheduleUpdate);
      } else {
        scrollTarget.removeEventListener("scroll", scheduleUpdate);
      }
      window.removeEventListener("resize", scheduleUpdate);
    };
  }, [
    activeComment?.displayName,
    activeCommentId,
    activeThreadReplies.length,
    marginOffsets.bottom,
    marginOffsets.top,
    onThreadNoticeChange,
    onThreadNoticeVisuals,
    visibilityRoot,
    visibilityRootRef,
  ]);

  if (!normalizedComments.length) {
    return (
      <section className={listSectionClassName} aria-label={t("comments.sectionLabel", {}, "Comments")}>
        <p className={styles.commentEmpty}>{t("comments.empty", {}, "No comments yet")}</p>
      </section>
    );
  }

  const getReplyReaction = (commentId, reply) =>
    replyReactions[commentId]?.[reply.id] ?? {
      likes: reply.likes ?? 0,
      dislikes: reply.dislikes ?? 0,
      liked: false,
      disliked: false,
    };

  const renderReplyActions = (commentId, reply) => (
    <PostCommentToolbar
      comment={{ id: commentId }}
      reply={reply}
      reaction={getReplyReaction(commentId, reply)}
      isTargetReplied={isTargetReplied}
      onReply={handleOpenReplyComposer}
      renderReactionButtons={renderReactionButtons}
      onLike={() => onReplyLike?.(commentId, reply.id)}
      onDislike={() => onReplyDislike?.(commentId, reply.id)}
    />
  );

  return (
    <section className={listSectionClassName} aria-label={t("comments.sectionLabel", {}, "Comments")}>
      <div className={styles.commentListWrapper}>
        <ul className={styles.commentList}>
          {normalizedComments.map((comment) => {
            const commentUser = resolveUserForEntry(comment);
            const isThreadActive = activeCommentId === comment.id;
            const replies = getRepliesForComment(comment);
            const mediaItems = comment?.mediaItems ?? mapCommentMediaItems(comment);
            const commentReaction = commentReactions[comment.id] ?? {
              likes: comment.likes ?? 0,
              dislikes: comment.dislikes ?? 0,
              liked: false,
              disliked: false,
            };

            return (
              <li key={comment.id} className={styles.commentListItem}>
                <div
                  className={combineClassNames(styles.commentItem, isThreadActive ? styles.commentItemActive : "")}
                  role="button"
                  tabIndex={0}
                  aria-pressed={isThreadActive}
                  data-comment-id={comment.id}
                  onClick={() => handleCommentSelect(comment.id)}
                  onKeyDown={(event) => {
                    if (event.key === "Enter" || event.key === " ") {
                      event.preventDefault();
                      handleCommentSelect(comment.id);
                    }
                  }}
                  ref={isThreadActive ? activeCommentRef : null}
                >
                  <button
                    type="button"
                    className={combineClassNames(styles.commentAvatar, styles.commentAvatarButton)}
                    onClick={(event) => {
                      event.stopPropagation();
                      resolvedOpenProfile?.(commentUser ?? comment);
                    }}
                  >
                    <CommentAvatar
                      avatarUrl={commentUser?.avatarUrl ?? comment.avatarUrl}
                      displayName={commentUser?.displayName ?? comment.displayName}
                      handle={commentUser?.handle ?? comment.handle}
                    />
                  </button>
                  <div className={styles.commentBody}>
                    {renderCommentMeta(comment, resolvedOpenProfile, t)}
                    <p className={styles.commentText}><MentionText text={comment.text} onOpenProfile={resolvedOpenProfile} /></p>
                    {renderCommentMedia(mediaItems)}
                    {renderCommentLink(comment, mediaItems)}
                    <div className={styles.commentFooter}>
                      <PostCommentToolbar
                        comment={comment}
                        reaction={commentReaction}
                        replyCount={
                          activeCommentId === comment.id && normalizedSelectedReplies.length > 0
                            ? normalizedSelectedReplies.length
                            : comment?.replies?.length ?? 0
                        }
                        hasMoreReplies={Boolean(comment?.hasMoreReplies)}
                        isTargetReplied={isTargetReplied}
                        onReply={handleOpenReplyComposer}
                        renderReactionButtons={renderReactionButtons}
                        onLike={() => onCommentLike?.(comment.id)}
                        onDislike={() => onCommentDislike?.(comment.id)}
                      />
                    </div>
                    {activeReplyTarget?.commentId === comment.id && !activeReplyTarget?.replyId ? (
                      <PostCommentComposer
                        target={{ commentId: comment.id }}
                        placeholder={t("comments.replyPlaceholder", {}, "Reply to this comment...")}
                        value={replyDrafts[comment.id] ?? ""}
                        onChange={handleReplyDraftChange}
                        onSubmit={handleReplyDraftSubmit}
                      />
                    ) : null}
                  </div>
                </div>
                {isThreadActive && threadNotice?.commentId === comment.id ? (
                  <ContextNoticeBar
                    ref={inlineNoticeRef}
                    className={styles.threadNoticeBarInFlow}
                    text={
                      <>
                        {t("post.viewingRepliesFrom", {}, "Viewing replies from")}{" "}
                        <strong>{threadNotice?.displayName ?? ""}</strong>.
                      </>
                    }
                    actionLabel={t('post.closeThread', {}, 'Close thread')}
                    actionAriaLabel={
                      threadNotice?.displayName
                        ? t('post.closeThreadUser', { name: threadNotice.displayName }, `Close reply thread from ${threadNotice.displayName}`)
                        : t('post.closeThread', {}, 'Close thread')
                    }
                    onAction={(event) => {
                      event.stopPropagation();
                      onDismissThreadNotice?.();
                    }}
                    animated
                  />
                ) : null}
                {isThreadActive ? (
                  <PostCommentThread
                    comment={comment}
                    replies={replies}
                    isActive={isThreadActive}
                    activeReplyTarget={activeReplyTarget}
                    activeThreadContainerRef={activeThreadContainerRef}
                    threadSentinelRef={threadSentinelRef}
                    replyPaginationSentinelRef={replyPaginationSentinelRef}
                    onOpenProfile={resolvedOpenProfile}
                    renderAvatar={(avatarProps) => <CommentAvatar {...avatarProps} />}
                    renderMeta={(entry) => renderCommentMeta(entry, resolvedOpenProfile, t)}
                    renderMedia={renderCommentMedia}
                    renderLink={renderCommentLink}
                    renderReplyActions={renderReplyActions}
                    replyDrafts={replyDrafts}
                    onReplyDraftChange={handleReplyDraftChange}
                    onReplyDraftSubmit={handleReplyDraftSubmit}
                    mapCommentMediaItems={mapCommentMediaItems}
                  />
                ) : null}
              </li>
            );
          })}
        </ul>
        <div ref={paginationSentinelRef} className={styles.paginationSentinel} aria-hidden="true" />
        {parentCommentsLoadMore && (parentCommentsLoadMore.hasMore || parentCommentsLoadMore.error) ? (
          <LoadMoreButton
            label={t('comments.loadMoreComments', {}, 'Show more comments')}
            isLoading={parentCommentsLoadMore.isLoading}
            error={parentCommentsLoadMore.error}
            onClick={parentCommentsLoadMore.onLoadMore}
          />
        ) : null}
      </div>
    </section>
  );
}

/**
 * Public comment list wrapper.
 *
 * Post cards can render with plain props, while detail panels can opt into a
 * local `PostThreadProvider` so deeply nested comment controls read the same
 * selected-thread contract without prop drilling.
 *
 * @param {Object} props - Wrapper props.
 * @param {Array<Object>} [props.comments=[]] - Comment entities to render.
 * @param {Object} [props.threadContextValue] - Optional `PostThreadContext` value.
 * @param {boolean} [props.useThreadProvider=false] - Whether to mount a local thread provider.
 * @returns {import("react").ReactElement} Comment list content, optionally provider-wrapped.
 */
export default function PostComments({ comments = [], threadContextValue, useThreadProvider = false, ...props }) {
  const content = <PostCommentsContent comments={comments} {...props} />;

  if (useThreadProvider) {
    return <PostThreadProvider value={threadContextValue}>{content}</PostThreadProvider>;
  }

  return content;
}
