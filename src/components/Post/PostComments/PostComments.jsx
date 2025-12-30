import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { formatRelativeTime } from "../../../shared/utils/date";

import CommentActionButton from "../CommentActionButton";

import styles from "./PostComments.module.css";

const CURRENT_USER_INITIALS = "TU";
const CURRENT_USER_AVATAR_URL = "";


function combineClassNames(...classes) {
  return classes.filter(Boolean).join(" ");
}

function resolveAvatarInitials(initials, displayName, handle) {
  if (typeof initials === "string" && initials.trim()) {
    return initials.trim().slice(0, 2).toUpperCase();
  }

  const baseLabel = displayName?.trim() || handle?.replace(/^@/, "")?.trim();
  if (!baseLabel) {
    return "??";
  }

  return baseLabel
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();
}

function buildAvatarPlaceholder(handle, initials) {
  if (!handle && !initials) {
    return null;
  }

  const baseHandle =
    typeof handle === "string" && handle.trim()
      ? handle.replace(/^@/, "").trim().toLowerCase()
      : "perfil";
  const safeInitials = initials ? initials.slice(0, 2).toUpperCase() : "";
  return `https://avatar.vercel.sh/${encodeURIComponent(baseHandle)}.svg?text=${encodeURIComponent(
    safeInitials
  )}`;
}

function parseMarginOffsets(marginString) {
  const raw = typeof marginString === "string" ? marginString.trim() : "";
  if (!raw) {
    return { top: 0, bottom: 0 };
  }

  const parts = raw.split(/\s+/);
  const [top, horizontal, bottom] =
    parts.length === 1
      ? [parts[0], parts[0], parts[0]]
      : parts.length === 2
        ? [parts[0], parts[1], parts[0]]
        : [parts[0], parts[1], parts[2]];

  const parseValue = (value) => {
    const parsed = parseFloat(value);
    return Number.isFinite(parsed) ? parsed : 0;
  };

  return {
    top: parseValue(top),
    bottom: parseValue(bottom ?? horizontal ?? top),
  };
}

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

function formatMention(handle, displayName) {
  const h = handle?.trim();
  if (h) return h.startsWith("@") ? h : `@${h}`;

  const n = displayName?.trim();
  return n ? `@${n}` : "";
}

function resolveRelativeTimestamp(entry) {
  if (!entry) {
    return { relativeTime: "", time: "" };
  }

  const sourceDate = entry.postedAt ?? entry.time;
  const computedRelative = sourceDate ? formatRelativeTime(sourceDate) : "";
  const normalizedRelative = computedRelative || entry.relativeTime || "";
  const normalizedTime = normalizedRelative || entry.time || entry.relativeTime || "";

  return {
    relativeTime: normalizedRelative,
    time: normalizedTime,
  };
}

export default function PostComments({
  comments = [],
  selectedCommentId,
  selectedComment,
  selectedReplies = [],
  onSelectComment,
  onReplySelect,
  onOpenProfile,
  commentReactions,
  replyReactions,
  onCommentLike,
  onCommentDislike,
  onReplyLike,
  onReplyDislike,
  renderReactionButtons,
  onThreadNoticeChange,
  visibilityRoot,
  visibilityRootRef,
  visibilityRootMargin = "-72px 0px 0px 0px",
}) {
  const resolvedCommentReactions = commentReactions ?? {};
  const resolvedReplyReactions = replyReactions ?? {};
  const [activeReplyTarget, setActiveReplyTarget] = useState(null);
  const [replyDrafts, setReplyDrafts] = useState({});
  const activeCommentRef = useRef(null);
  const activeThreadContainerRef = useRef(null);
  const threadSentinelRef = useRef(null);
  const noticeStateRef = useRef("hide");

  const normalizeReplies = useCallback(
    (replyList = []) =>
      replyList.map((reply) => {
        const { relativeTime, time } = resolveRelativeTimestamp(reply);
        return {
          ...reply,
          relativeTime,
          time,
        };
      }),
    []
  );

  const normalizeComment = useCallback(
    (comment) => {
      if (!comment) return null;

      const { relativeTime, time } = resolveRelativeTimestamp(comment);

      return {
        ...comment,
        relativeTime,
        time,
        replies: normalizeReplies(comment.replies ?? []),
      };
    },
    [normalizeReplies]
  );

  const normalizedComments = useMemo(
    () => comments.map((comment) => normalizeComment(comment)),
    [comments, normalizeComment]
  );

  const normalizedSelectedComment = useMemo(
    () => (selectedComment ? normalizeComment(selectedComment) : null),
    [normalizeComment, selectedComment]
  );

  const normalizedSelectedReplies = useMemo(
    () => normalizeReplies(selectedReplies),
    [normalizeReplies, selectedReplies]
  );

  const activeComment = useMemo(() => {
    if (normalizedSelectedComment) return normalizedSelectedComment;
    if (selectedCommentId) {
      return normalizedComments.find((comment) => comment.id === selectedCommentId) ?? null;
    }

    return null;
  }, [normalizedComments, normalizedSelectedComment, selectedCommentId]);

  const activeCommentId = activeComment?.id ?? null;

  const marginOffsets = useMemo(
    () => parseMarginOffsets(visibilityRootMargin),
    [visibilityRootMargin]
  );

  const getRepliesForComment = useCallback(
    (comment) => {
      if (!comment) return [];

      if (activeCommentId === comment.id && normalizedSelectedReplies.length > 0) {
        return normalizedSelectedReplies;
      }

      return Array.isArray(comment.replies) ? comment.replies : [];
    },
    [activeCommentId, normalizedSelectedReplies]
  );

  const activeThreadReplies = useMemo(() => {
    if (!activeCommentId || !activeComment) return [];
    return getRepliesForComment(activeComment);
  }, [activeComment, activeCommentId, getRepliesForComment]);


  const getScrollParent = (start) => {
  let el = start;

  while (el && el !== document.body) {
    const style = getComputedStyle(el);
    const canScroll = /(auto|scroll|overlay)/.test(style.overflowY);
    const isScrollable = canScroll && el.scrollHeight - el.clientHeight > 1;

    if (isScrollable) return el;
    el = el.parentElement;
  }

  return window;
};

  useEffect(() => {
    if (!activeCommentId) {
      onThreadNoticeChange?.(null);
      return;
    }

    if (!activeThreadReplies.length) {
      onThreadNoticeChange?.(null);
      return;
    }

    const rootEl = visibilityRoot ?? visibilityRootRef?.current ?? null;

    // punto de partida para buscar (mejor que rootEl si rootEl no scrollea)
    const baseNode = rootEl ?? activeCommentRef.current ?? activeThreadContainerRef.current;
    const scrollTarget = rootEl ?? getScrollParent(baseNode);
    const scrollTargetLabel =
      scrollTarget === window
        ? "window"
        : scrollTarget
          ? scrollTarget.className || scrollTarget.id || "element"
          : "null";

    const getViewportBounds = () => {
      if (scrollTarget === window) {
        return { top: 0, bottom: window.innerHeight };
      }
      const r = scrollTarget.getBoundingClientRect();
      return { top: r.top, bottom: r.bottom };
    };

    const isVisible = (rect, top, bottom) => rect.bottom > top && rect.top < bottom;
    const edgeBuffer = 12;

    const update = () => {
      const commentEl = activeCommentRef.current;
      const threadEl = activeThreadContainerRef.current;

      if (!commentEl || !threadEl) {
        onThreadNoticeChange?.(null);
        return;
      }

      const { top, bottom } = getViewportBounds();
      const adjustedTop = top - marginOffsets.top;
      const adjustedBottom = bottom + marginOffsets.bottom;

      const commentRect = commentEl.getBoundingClientRect();
      const threadRect = threadEl.getBoundingClientRect();

      const commentClearlyHidden =
        commentRect.bottom < adjustedTop - edgeBuffer || commentRect.top > adjustedBottom + edgeBuffer;
      const commentClearlyVisible =
        commentRect.bottom > adjustedTop + edgeBuffer && commentRect.top < adjustedBottom - edgeBuffer;
      const isCommentVisible = isVisible(commentRect, adjustedTop, adjustedBottom);
      const isThreadVisible = isVisible(threadRect, adjustedTop, adjustedBottom);

      const scrollRect =
        scrollTarget && scrollTarget !== window && scrollTarget?.getBoundingClientRect
          ? scrollTarget.getBoundingClientRect()
          : null;
      const commentStyles = getComputedStyle(commentEl);
      const threadStyles = getComputedStyle(threadEl);

      console.debug("[threadNotice:comments]", {
        activeCommentId,
        scrollTarget: scrollTargetLabel,
        scrollRect: scrollRect
          ? {
              top: scrollRect.top,
              bottom: scrollRect.bottom,
              left: scrollRect.left,
              right: scrollRect.right,
              width: scrollRect.width,
              height: scrollRect.height,
            }
          : null,
        commentNode: commentEl?.className || commentEl?.id || null,
        threadNode: threadEl?.className || threadEl?.id || null,
        marginOffsets,
        viewport: { top, bottom, adjustedTop, adjustedBottom },
        commentRect: {
          top: commentRect.top,
          bottom: commentRect.bottom,
          height: commentRect.height,
        },
        commentStyles: {
          position: commentStyles.position,
          display: commentStyles.display,
          visibility: commentStyles.visibility,
          zIndex: commentStyles.zIndex,
        },
        threadRect: {
          top: threadRect.top,
          bottom: threadRect.bottom,
          height: threadRect.height,
        },
        threadStyles: {
          position: threadStyles.position,
          display: threadStyles.display,
          visibility: threadStyles.visibility,
          zIndex: threadStyles.zIndex,
        },
        isCommentVisible,
        isThreadVisible,
      });

      const nextNoticeState = isThreadVisible
        ? commentClearlyHidden
          ? "show"
          : commentClearlyVisible
            ? "hide"
            : noticeStateRef.current
        : "hide";

      noticeStateRef.current = nextNoticeState;

      if (nextNoticeState === "show") {
        onThreadNoticeChange?.({
          commentId: activeCommentId,
          displayName: activeComment?.displayName,
        });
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

    // 1) primer cálculo tras layout (evita “medir antes de que pinte”)
    const raf = requestAnimationFrame(update);

    // 2) listeners
    if (scrollTarget === window) {
      window.addEventListener("scroll", scheduleUpdate, { passive: true });
    } else {
      scrollTarget.addEventListener("scroll", scheduleUpdate, { passive: true });
    }

    window.addEventListener("resize", scheduleUpdate);

    return () => {
      cancelAnimationFrame(raf);
      if (queuedFrame) {
        cancelAnimationFrame(queuedFrame);
      }
      if (scrollTarget === window) {
        window.removeEventListener("scroll", scheduleUpdate);
      } else {
        scrollTarget.removeEventListener("scroll", scheduleUpdate);
      }
      window.removeEventListener("resize", scheduleUpdate);
    };
  }, [
    activeCommentId,
    activeComment?.displayName,
    activeThreadReplies.length,
    visibilityRoot,
    visibilityRootRef,
    marginOffsets,
    onThreadNoticeChange,
    marginOffsets.bottom,
    marginOffsets.top,
  ]);

  const hasComments = normalizedComments.length > 0;

  const mapCommentMediaItems = (comment) => {
    if (!comment) return [];

    const mediaSources = [];

    if (comment.media) {
      const mediaUrl = typeof comment.media === "string" ? comment.media : comment.media.url;
      if (mediaUrl) {
        mediaSources.push({
          id: `${comment.id ?? "comment"}-media-main`,
          url: mediaUrl,
          alt: comment.media?.alt ?? "Contenido relacionado con el comentario",
          type: comment.media?.type ?? "image",
          poster: comment.media?.poster ?? comment.media?.thumbnail ?? comment.media?.previewUrl,
        });
      }
    }

    if (Array.isArray(comment.attachments?.media)) {
      comment.attachments.media.forEach((item, index) => {
        const url =
          (typeof item === "string" && item) ||
          item?.url ||
          item?.previewUrl ||
          item?.src ||
          item?.thumbnail;

        if (!url) return;

        mediaSources.push({
          id: item?.id ?? `${comment.id ?? "comment"}-attachment-${index}`,
          url,
          alt: item?.alt ?? "Contenido relacionado con el comentario",
          type: item?.type ?? "image",
          poster: item?.poster ?? item?.thumbnail ?? item?.previewUrl,
        });
      });
    }

    return mediaSources;
  };

  const renderCommentMedia = (comment) => {
    const mediaItems = comment?.mediaItems ?? mapCommentMediaItems(comment);
    if (!mediaItems.length) return null;

    if (mediaItems.length === 1) {
      const item = mediaItems[0];
      return (
        <div className={styles.commentMedia} data-count="1">
          <figure className={`${styles.commentMediaItem} ${styles.commentMediaSingle}`.trim()}>
            {item.type === "video" ? (
              <video
                src={item.url}
                className={styles.commentMediaVisual}
                controls
                playsInline
                muted
              ></video>
            ) : (
              <img
                src={item.url}
                alt={item.alt ?? "Contenido relacionado con el comentario"}
                className={styles.commentMediaVisual}
                loading="lazy"
              />
            )}
          </figure>
        </div>
      );
    }

    const gridClassName = `${styles.commentMediaGrid} ${mediaItems.length === 3 ? styles.commentMediaGridThree : ""
      }`.trim();

    return (
      <div className={styles.commentMedia} data-count={mediaItems.length}>
        <div className={gridClassName} data-count={mediaItems.length}>
          {mediaItems.map((item) => (
            <figure key={item.id ?? item.url} className={styles.commentMediaItem}>
              {item.type === "video" ? (
                <video
                  src={item.url}
                  className={styles.commentMediaVisual}
                  controls
                  playsInline
                  muted
                ></video>
              ) : (
                <img
                  src={item.url}
                  alt={item.alt ?? "Contenido relacionado con el comentario"}
                  className={styles.commentMediaVisual}
                  loading="lazy"
                />
              )}
            </figure>
          ))}
        </div>
      </div>
    );
  };


  const getReplyCount = (comment) => {
    const repliesForCount =
      activeCommentId === comment?.id && normalizedSelectedReplies.length > 0
        ? normalizedSelectedReplies
        : comment?.replies ?? [];

    return repliesForCount.length;
  };

  const handleCommentSelect = (commentId) => {
    if (!onSelectComment) return;

    if (!commentId || activeCommentId === commentId) {
      onSelectComment(null);
      return;
    }

    onSelectComment(commentId);
  };

  useEffect(() => {
    const handleEsc = (event) => {
      if (event.key === "Escape") {
        if (activeCommentId) {
          onSelectComment?.(null);
        }
        if (activeReplyTarget) {
          setActiveReplyTarget(null);
        }
      }
    };

    window.addEventListener("keydown", handleEsc);
    return () => window.removeEventListener("keydown", handleEsc);
  }, [activeCommentId, activeReplyTarget, onSelectComment]);

  const buildTargetKey = (target) =>
    target?.replyId ? `${target.commentId}-${target.replyId}` : `${target?.commentId ?? ""}`;

  const handleOpenReplyComposer = (target) => {
    if (!target?.commentId) return;
    setActiveReplyTarget((previous) => {
      if (previous && buildTargetKey(previous) === buildTargetKey(target)) {
        return null;
      }
      return target;
    });
    const key = buildTargetKey(target);
    setReplyDrafts((prev) => ({
      ...prev,
      [key]: prev[key] ?? "",
    }));
    onReplySelect?.(target);
  };

  const handleReplyDraftChange = (target, value) => {
    const key = buildTargetKey(target);
    setReplyDrafts((prev) => ({
      ...prev,
      [key]: value,
    }));
  };

  const autosizeTextarea = (element) => {
    if (!element) return;
    element.style.height = "auto";
    element.style.height = `${element.scrollHeight}px`;
  };

  const handleReplyDraftSubmit = (target) => {
    const key = buildTargetKey(target);
    const text = (replyDrafts[key] ?? "").trim();
    if (!text) return;

    // Aquí podríamos conectar con el manejador real de envío cuando exista.
    setReplyDrafts((prev) => ({
      ...prev,
      [key]: "",
    }));
    setActiveReplyTarget(null);
  };

  const renderInlineComposer = (target, placeholder = "Responder...") => {
    const key = buildTargetKey(target);
    const value = replyDrafts[key] ?? "";

    return (
      <div className={styles.inlineReplyComposer} aria-label="Responder comentario">
        <div className={styles.inlineReplyComposerBody}>
          <div className={styles.inlineReplyComposerAvatar} aria-hidden="true">
            {CURRENT_USER_AVATAR_URL ? (
              <img
                src={CURRENT_USER_AVATAR_URL}
                alt="Avatar del autor"
                className={styles.inlineReplyComposerAvatarImage}
              />
            ) : (
              <span>{CURRENT_USER_INITIALS}</span>
            )}
          </div>
          <div className={styles.inlineReplyComposerFields}>
            <div className={styles.inlineReplyComposerField}>
              <textarea
                className={styles.inlineReplyComposerTextarea}
                placeholder={placeholder}
                value={value}
                onChange={(event) => {
                  handleReplyDraftChange(target, event.target.value);
                  autosizeTextarea(event.target);
                }}
                rows={2}
              ></textarea>
            </div>
            <div className={styles.inlineReplyComposerFooter}>
              <div className={styles.inlineReplyComposerActions}>
                <button
                  type="button"
                  className={`${styles.inlineReplySubmit} ${!value.trim() ? styles.inlineReplySubmitDisabled : ""}`.trim()}
                  disabled={!value.trim()}
                  onClick={() => handleReplyDraftSubmit(target)}
                >
                  Responder
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  };

  const renderCommentActions = (comment, reaction, isThreadActive) => {

    return (
      <div className={styles.commentActions}>
        <CommentActionButton
          isActive={isThreadActive}
          icon="fa-regular fa-comment-dots"
          activeIcon="fa-solid fa-comment-dots"
          count={getReplyCount(comment)}
          label="Responder a este comentario"
          onClick={(e) => {
            e.stopPropagation();
            handleOpenReplyComposer({ commentId: comment.id });
          }}
          onKeyDown={(e) => e.stopPropagation()}
        />
        {typeof renderReactionButtons === "function"
          ? renderReactionButtons({
            reaction,
            onLike: (event) => {
              event.stopPropagation();
              onCommentLike?.(comment.id);
            },
            onDislike: (event) => {
              event.stopPropagation();
              onCommentDislike?.(comment.id);
            },
          })
          : null}
      </div>
    );
  };

  const renderReplyActions = (commentId, reply, reaction) => {
    return (
      <div className={styles.commentActions}>
        <CommentActionButton
          className={styles.commentActionButtonIconOnly}
          icon="fa-regular fa-comment-dots"
          activeIcon="fa-solid fa-comment-dots"
          label={`Responder a ${reply.displayName}`}
          title={`Responder a ${reply.displayName}`}
          showCount={false}
          onClick={() => handleOpenReplyComposer({ commentId, replyId: reply.id })}
        />
        {typeof renderReactionButtons === "function"
          ? renderReactionButtons({
            reaction,
            onLike: (event) => {
              event.stopPropagation();
              onReplyLike?.(commentId, reply.id);
            },
            onDislike: (event) => {
              event.stopPropagation();
              onReplyDislike?.(commentId, reply.id);
            },
          })
          : null}
      </div>
    );
  };

  if (!hasComments) {
    return (
      <section className={styles.commentsSection} aria-label="Comentarios">
        <p className={styles.commentEmpty}>No hay comentarios aún</p>
      </section>
    );
  }

  const renderCommentMeta = (comment) => (
    <div className={styles.commentMeta}>
      <button
        type="button"
        className={styles.commentDisplayNameButton}
        onClick={(event) => {
          event.stopPropagation();
          onOpenProfile?.(comment);
        }}
        aria-label={`Abrir perfil de ${comment.displayName}`}
      >
        <span className={styles.commentDisplayName}>{comment.displayName}</span>
      </button>
      {comment.isVerified ? (
        <i
          className={`fa-solid fa-circle-check ${styles.commentVerifiedIcon}`}
          aria-label="Cuenta verificada"
        ></i>
      ) : null}
      <button
        type="button"
        className={styles.commentHandleButton}
        onClick={(event) => {
          event.stopPropagation();
          onOpenProfile?.(comment);
        }}
        aria-label={`Abrir perfil de ${comment.displayName}`}
      >
        <span className={styles.commentHandle}>
          {comment.handle || formatMention(comment.handle, comment.displayName)}
        </span>
      </button>
      <span aria-hidden="true">·</span>
      <span className={styles.commentTime}>{comment.relativeTime || comment.time}</span>
    </div>
  );

  const renderCommentItem = (comment) => {
    const reaction =
      resolvedCommentReactions[comment.id] ?? {
        likes: comment.likes ?? 0,
        dislikes: comment.dislikes ?? 0,
        liked: false,
        disliked: false,
      };

    const isThreadActive = activeCommentId === comment.id;
    const replies = getRepliesForComment(comment);

    return (
      <li key={comment.id} className={styles.commentListItem}>
        <div
          className={`${styles.commentItem} ${isThreadActive ? styles.commentItemActive : ""}`.trim()}
          role="button"
          tabIndex={0}
          aria-pressed={isThreadActive}
          onClick={() => handleCommentSelect(comment.id)}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              handleCommentSelect(comment.id);
            }
          }}
          ref={isThreadActive ? activeCommentRef : null}
        >
          <div className={`${styles.commentAvatar} ${styles.commentAvatarButton}`.trim()} aria-hidden="true">
            <CommentAvatar
              avatarUrl={comment.avatarUrl}
              initials={comment.initials}
              displayName={comment.displayName}
              handle={comment.handle}
            />
          </div>
          <div className={styles.commentBody}>
            {renderCommentMeta(comment)}
            <p className={styles.commentText}>{comment.text}</p>
            {renderCommentMedia(comment)}
            <div className={styles.commentFooter}>
              {renderCommentActions(comment, reaction, isThreadActive)}
            </div>
            {activeReplyTarget?.commentId === comment.id && !activeReplyTarget?.replyId
              ? renderInlineComposer({ commentId: comment.id }, "Responder a este comentario...")
              : null}
          </div>
        </div>
        {isThreadActive ? renderInlineReplies(comment, replies) : null}
      </li>
    );
  };

  const renderInlineReplies = (comment, replies) => {
    const isThreadActive = activeCommentId === comment.id;

    return (
      <div
        ref={isThreadActive ? activeThreadContainerRef : null}
        className={styles.commentInlineThread}
      >
      <div
        ref={isThreadActive ? threadSentinelRef : null}
        className={styles.threadSentinel}
        aria-hidden="true"
      />
        {replies.length ? (
          <ul className={styles.commentReplyList}>
            {replies.map((reply) => {
              const replyReaction =
                resolvedReplyReactions[comment.id]?.[reply.id] ?? {
                  likes: reply.likes ?? 0,
                  dislikes: reply.dislikes ?? 0,
                  liked: false,
                  disliked: false,
                };

              return (
                <li key={reply.id} className={styles.commentReplyListItem}>
                  <div className={`${styles.commentItem} ${styles.commentReplyItem}`.trim()}>
                    <div className={`${styles.commentAvatar} ${styles.commentReplyAvatar}`.trim()} aria-hidden="true">
                      <CommentAvatar
                        avatarUrl={reply.avatarUrl}
                        initials={reply.initials}
                        displayName={reply.displayName}
                        handle={reply.handle}
                      />
                    </div>
                    <div className={`${styles.commentBody} ${styles.commentReplyBody}`.trim()}>
                      {renderCommentMeta(reply)}
                      <p className={styles.commentText}>{reply.text}</p>
                      {renderCommentMedia(reply)}
                      <div className={styles.commentFooter}>
                        {renderReplyActions(comment.id, reply, replyReaction)}
                        {activeReplyTarget?.commentId === comment.id &&
                          activeReplyTarget?.replyId === reply.id
                          ? renderInlineComposer(
                            { commentId: comment.id, replyId: reply.id },
                            `Responder a ${reply.displayName}...`
                          )
                          : null}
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
  };

  return (
    <section className={`${styles.commentsSection} ${styles.commentListSection}`.trim()} aria-label="Comentarios">
      <div className={styles.commentListWrapper}>
        <ul className={styles.commentList}>
          {normalizedComments.map((comment) => renderCommentItem(comment))}
        </ul>
      </div>
    </section>
  );
}
