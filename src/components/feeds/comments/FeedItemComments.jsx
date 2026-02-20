import { useEffect, useMemo, useRef } from "react";
import { usePostProfileAction } from "../../../shared/contexts/PostProfileContext";
import { PostThreadProvider, usePostThread } from "../../../shared/contexts/PostThreadContext";
import { getLinkPreviewData } from "../../../shared/utils/links";

import ContextNoticeBar from "../../ContextNoticeBar";
import FeedItemCommentComposer from "./FeedItemCommentComposer";
import FeedItemCommentThread from "./FeedItemCommentThread";
import FeedItemCommentToolbar from "./FeedItemCommentToolbar";
import { useFeedItemComments } from "./hooks/useFeedItemComments";
import {
  buildAvatarPlaceholder,
  combineClassNames,
  formatMention,
  getScrollParent,
  mapCommentMediaItems,
  parseMarginOffsets,
  resolveAvatarInitials,
  resolveProfileForEntry,
} from "./hooks/threadUtils";

import styles from "./FeedItemComments.module.css";

function CommentAvatar({ avatarUrl, initials, displayName, handle, className = "" }) {
  const resolvedInitials = resolveAvatarInitials(initials, displayName, handle);
  const effectiveAvatarUrl = avatarUrl || buildAvatarPlaceholder(handle, resolvedInitials);

  if (effectiveAvatarUrl) {
    return (
      <img
        src={effectiveAvatarUrl}
        alt={`Avatar de ${displayName ?? handle ?? "la cuenta"}`}
        className={combineClassNames(styles.commentAvatarImage, className)}
        loading="lazy"
      />
    );
  }

  return (
    <span className={combineClassNames(styles.commentAvatarInitials, className)} aria-hidden="true">
      {resolvedInitials}
    </span>
  );
}

function FeedItemCommentsContent({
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
  threadNotice,
  onDismissThreadNotice,
  visibilityRoot,
  visibilityRootRef,
  visibilityRootMargin = "-72px 0px 0px 0px",
  variant = "default",
}) {
  const threadContext = usePostThread();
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
  } = useFeedItemComments({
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
      const rawP = (260 - dist) / 260;
      const progress = easeOutCubic(clamp01(rawP));
      const docked = commentRect.bottom <= adjustedTop - 4;
      const gapT = docked ? clamp01((dist + 60) / 20) : progress;
      const gapProgress = docked ? 0.5 + 0.5 * gapT : gapT;

      if (inlineNoticeRef.current) {
        inlineNoticeRef.current.style.setProperty("--thread-notice-progress", String(progress));
        inlineNoticeRef.current.style.setProperty("--thread-notice-gap-progress", String(gapProgress));
        inlineNoticeRef.current.dataset.visible = progress > 0.01 ? "true" : "false";
      }
      threadEl.style.setProperty("--thread-notice-gap", `${4 * gapProgress}px`);

      onThreadNoticeVisuals?.({
        docked,
        progress,
        dockY: -12 * (1 - progress),
        interactive: progress > 0.92 && dist <= 8,
      });

      const isThreadVisible = threadRect.bottom > adjustedTop + 4 && threadRect.top < adjustedBottom - 4;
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
      <section className={listSectionClassName} aria-label="Comentarios">
        <p className={styles.commentEmpty}>No hay comentarios aún</p>
      </section>
    );
  }

  const renderMedia = (mediaItems = []) => {
    if (!mediaItems.length) return null;
    if (mediaItems.length === 1) {
      const item = mediaItems[0];
      return (
        <div className={styles.commentMedia} data-count="1">
          <figure
            className={combineClassNames(styles.commentMediaItem, styles.commentMediaSingle)}
            style={item.aspectRatio ? { "--media-aspect-ratio": item.aspectRatio } : undefined}
          >
            {item.type === "video" ? (
              <video src={item.url} className={styles.commentMediaVisual} controls playsInline muted></video>
            ) : (
              <img src={item.url} alt={item.alt ?? "Contenido relacionado con el comentario"} className={styles.commentMediaVisual} loading="lazy" />
            )}
          </figure>
        </div>
      );
    }

    return (
      <div className={styles.commentMedia} data-count={mediaItems.length}>
        <div className={combineClassNames(styles.commentMediaGrid, mediaItems.length === 3 ? styles.commentMediaGridThree : "")} data-count={mediaItems.length}>
          {mediaItems.map((item) => (
            <figure key={item.id ?? item.url} className={styles.commentMediaItem}>
              {item.type === "video" ? (
                <video src={item.url} className={styles.commentMediaVisual} controls playsInline muted></video>
              ) : (
                <img src={item.url} alt={item.alt ?? "Contenido relacionado con el comentario"} className={styles.commentMediaVisual} loading="lazy" />
              )}
            </figure>
          ))}
        </div>
      </div>
    );
  };

  const renderLink = (comment, mediaItems = []) => {
    if (!comment || mediaItems.length) return null;
    const links = Array.isArray(comment.attachments?.links) ? comment.attachments.links : [];
    const preview = getLinkPreviewData(links[0]);
    if (!preview) return null;

    return (
      <a className={styles.commentLinkPreview} href={preview.url} target="_blank" rel="noopener noreferrer" onClick={(event) => event.stopPropagation()}>
        {preview.image ? (
          <span className={styles.commentLinkMedia}>
            <img src={preview.image} alt={preview.imageAlt || preview.title} loading="lazy" />
          </span>
        ) : null}
        <span className={styles.commentLinkContent}>
          <span className={styles.commentLinkDomain}>{preview.siteName}</span>
          <span className={styles.commentLinkTitle}>{preview.title}</span>
          {preview.description ? <span className={styles.commentLinkDescription}>{preview.description}</span> : null}
        </span>
      </a>
    );
  };

  const renderMeta = (comment, commentProfile = resolveProfileForEntry(comment)) => {
    const resolvedHandle = commentProfile?.handle || comment.handle || formatMention(comment.handle, comment.displayName);
    const resolvedTime = comment.relativeTime || comment.time;

    return (
      <div className={styles.commentMeta}>
        <button
          type="button"
          className={styles.commentDisplayNameButton}
          onClick={(event) => {
            event.stopPropagation();
            resolvedOpenProfile?.(commentProfile ?? comment);
          }}
          aria-label={`Abrir perfil de ${commentProfile?.displayName ?? comment.displayName}`}
        >
          <span className={styles.commentDisplayName}>{commentProfile?.displayName ?? comment.displayName}</span>
          {comment.authorForumRole ? <span className={styles.commentRoleBadge}>{comment.authorForumRole}</span> : null}
        </button>
        {comment.isVerified ? <i className={`fa-solid fa-circle-check ${styles.commentVerifiedIcon}`} aria-label="Cuenta verificada"></i> : null}
        <button
          type="button"
          className={styles.commentHandleButton}
          onClick={(event) => {
            event.stopPropagation();
            resolvedOpenProfile?.(commentProfile ?? comment);
          }}
          aria-label={`Abrir perfil de ${commentProfile?.displayName ?? comment.displayName}`}
        >
          <span className={styles.commentHandle}>{resolvedHandle}</span>
        </button>
        <span aria-hidden="true">·</span>
        <span className={styles.commentTime}>{resolvedTime}</span>
      </div>
    );
  };

  const getReplyReaction = (commentId, reply) =>
    replyReactions[commentId]?.[reply.id] ?? {
      likes: reply.likes ?? 0,
      dislikes: reply.dislikes ?? 0,
      liked: false,
      disliked: false,
    };

  const renderReplyActions = (commentId, reply) => (
    <FeedItemCommentToolbar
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
    <section className={listSectionClassName} aria-label="Comentarios">
      <div className={styles.commentListWrapper}>
        <ul className={styles.commentList}>
          {normalizedComments.map((comment) => {
            const commentProfile = resolveProfileForEntry(comment);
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
                      resolvedOpenProfile?.(commentProfile ?? comment);
                    }}
                  >
                    <CommentAvatar
                      avatarUrl={commentProfile?.avatarUrl ?? comment.avatarUrl}
                      initials={commentProfile?.initials ?? comment.initials}
                      displayName={commentProfile?.displayName ?? comment.displayName}
                      handle={commentProfile?.handle ?? comment.handle}
                    />
                  </button>
                  <div className={styles.commentBody}>
                    {renderMeta(comment, commentProfile)}
                    <p className={styles.commentText}>{comment.text}</p>
                    {renderMedia(mediaItems)}
                    {renderLink(comment, mediaItems)}
                    <div className={styles.commentFooter}>
                      <FeedItemCommentToolbar
                        comment={comment}
                        reaction={commentReaction}
                        replyCount={
                          activeCommentId === comment.id && normalizedSelectedReplies.length > 0
                            ? normalizedSelectedReplies.length
                            : comment?.replies?.length ?? 0
                        }
                        isTargetReplied={isTargetReplied}
                        onReply={handleOpenReplyComposer}
                        renderReactionButtons={renderReactionButtons}
                        onLike={() => onCommentLike?.(comment.id)}
                        onDislike={() => onCommentDislike?.(comment.id)}
                      />
                    </div>
                    {activeReplyTarget?.commentId === comment.id && !activeReplyTarget?.replyId ? (
                      <FeedItemCommentComposer
                        target={{ commentId: comment.id }}
                        placeholder="Responder a este comentario..."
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
                        Viendo respuestas de <strong>{threadNotice?.displayName ?? ""}</strong>.
                      </>
                    }
                    actionLabel="Cerrar hilo"
                    actionAriaLabel={
                      threadNotice?.displayName
                        ? `Cerrar hilo de respuestas de ${threadNotice.displayName}`
                        : "Cerrar hilo de respuestas"
                    }
                    onAction={(event) => {
                      event.stopPropagation();
                      onDismissThreadNotice?.();
                    }}
                    animated
                  />
                ) : null}
                {isThreadActive ? (
                  <FeedItemCommentThread
                    comment={comment}
                    replies={replies}
                    isActive={isThreadActive}
                    activeReplyTarget={activeReplyTarget}
                    activeThreadContainerRef={activeThreadContainerRef}
                    threadSentinelRef={threadSentinelRef}
                    onOpenProfile={resolvedOpenProfile}
                    renderAvatar={(avatarProps) => <CommentAvatar {...avatarProps} />}
                    renderMeta={renderMeta}
                    renderMedia={renderMedia}
                    renderLink={renderLink}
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
      </div>
    </section>
  );
}

export default function FeedItemComments({ comments = [], threadContextValue, useThreadProvider = false, ...props }) {
  const content = <FeedItemCommentsContent comments={comments} {...props} />;

  if (useThreadProvider) {
    return <PostThreadProvider value={threadContextValue}>{content}</PostThreadProvider>;
  }

  return content;
}
