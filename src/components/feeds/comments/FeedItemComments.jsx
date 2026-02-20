import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { formatRelativeTime } from "../../../shared/utils/date";
import { getProfileByHandle } from "../../../shared/data/profiles";
import { usePostProfileAction } from "../../../shared/contexts/PostProfileContext";
import { PostThreadProvider, usePostThread } from "../../../shared/contexts/PostThreadContext";
import { getLinkPreviewData } from "../../../shared/utils/links";

import FeedItemCommentActionButton from "./FeedItemCommentActionButton";
import ContextNoticeBar from "../../ContextNoticeBar";

import styles from "./FeedItemComments.module.css";

const CURRENT_USER_INITIALS = "TU";
const CURRENT_USER_AVATAR_URL = "";
const EMPTY_REPLIES = [];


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

function resolveProfileForEntry(entry) {
  if (!entry) return null;
  const profile = getProfileByHandle(entry.handle, entry);
  return profile ?? entry;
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
  const selectedReplies =
    selectedRepliesProp ?? threadContext?.selectedReplies ?? EMPTY_REPLIES;
  const onSelectComment = onSelectCommentProp ?? threadContext?.onSelectComment;
  const onReplySelect = onReplySelectProp ?? threadContext?.onReplySelect;
  const commentReactions = commentReactionsProp ?? threadContext?.commentReactions;
  const replyReactions = replyReactionsProp ?? threadContext?.replyReactions;
  const onCommentLike = onCommentLikeProp ?? threadContext?.onCommentLike;
  const onCommentDislike = onCommentDislikeProp ?? threadContext?.onCommentDislike;
  const onReplyLike = onReplyLikeProp ?? threadContext?.onReplyLike;
  const onReplyDislike = onReplyDislikeProp ?? threadContext?.onReplyDislike;
  const renderReactionButtons =
    renderReactionButtonsProp ?? threadContext?.renderReactionButtons;
  const resolvedCommentReactions = commentReactions ?? {};
  const resolvedReplyReactions = replyReactions ?? {};
  const [activeReplyTarget, setActiveReplyTarget] = useState(null);
  const [replyDrafts, setReplyDrafts] = useState({});
  const [repliedTargets, setRepliedTargets] = useState({});
  const activeCommentRef = useRef(null);
  const activeThreadContainerRef = useRef(null);
  const threadSentinelRef = useRef(null);
  const noticeStateRef = useRef("hide");
  const inlineNoticeRef = useRef(null);
  const contextOpenProfile = usePostProfileAction();
  const resolvedOpenProfile = onOpenProfile ?? contextOpenProfile;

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

  const isCompact = variant === "compact";
  const sectionClassName = [
    styles.commentsSection,
    isCompact ? styles.commentsSectionCompact : "",
  ]
    .filter(Boolean)
    .join(" ");
  const listSectionClassName = [
    styles.commentsSection,
    styles.commentListSection,
    isCompact ? styles.commentsSectionCompact : "",
  ]
    .filter(Boolean)
    .join(" ");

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

    const isScrollable = (el) => {
      if (!el || el === window) return el === window;
      const style = getComputedStyle(el);
      const canScroll = /(auto|scroll|overlay)/.test(style.overflowY);
      return canScroll && el.scrollHeight - el.clientHeight > 1;
    };

    const baseNode = activeCommentRef.current ?? activeThreadContainerRef.current ?? rootEl;
    const scrollTarget =
      rootEl && isScrollable(rootEl) ? rootEl : getScrollParent(baseNode);

    const getViewportBounds = () => {
      if (scrollTarget === window) {
        return { top: 0, bottom: window.innerHeight };
      }
      const r = scrollTarget.getBoundingClientRect();
      return { top: r.top, bottom: r.bottom };
    };

    const update = () => {
      const commentEl = activeCommentRef.current;
      const threadEl = activeThreadContainerRef.current;

      // Si no hay nodos, solo “apaga” si antes estaba encendida
      if (!commentEl || !threadEl) {
        onThreadNoticeVisuals?.({
          docked: false,
          progress: 0,
          dockY: 0,
          interactive: false,
        });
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

      // Distancia (px) desde el “techo que tapa” hasta el bottom del comentario raíz
      // dist > 0 => aún está por debajo (visible en parte)
      // dist <= 0 => ya se fue por arriba
      const dist = commentRect.bottom - adjustedTop;

      // 1) Progreso visual: empieza antes (fadeRange px antes del umbral)
      const fadeRange = 260; // ajustable: "mucho antes"
      const rawP = (fadeRange - dist) / fadeRange; // dist=fadeRange => 0 ; dist=0 => 1
      const progress = easeOutCubic(clamp01(rawP));

      const docked = commentRect.bottom <= adjustedTop - 4; // ✅ raíz ya NO visible

      const inlineProgress = progress;
      const gapFadeStart = 60;
      const gapFadeEnd = 40;
      const gapT = docked
        ? clamp01((dist + gapFadeStart) / (gapFadeStart - gapFadeEnd))
        : progress;
      const gapProgress = docked ? 0.5 + 0.5 * gapT : gapT;

      const noticeEl = inlineNoticeRef.current;
      if (noticeEl) {
        noticeEl.style.setProperty("--thread-notice-progress", String(inlineProgress));
        noticeEl.style.setProperty("--thread-notice-gap-progress", String(gapProgress));
        noticeEl.dataset.visible = inlineProgress > 0.01 ? "true" : "false";
      }
      if (threadEl) {
        threadEl.style.setProperty("--thread-notice-gap", `${4 * gapProgress}px`);
      }

      // 2) Posición distinta: flotamos debajo del header hasta maxDock px
      const maxDock = 12;               // sutil
      const dockY = -maxDock * (1 - progress); // p=0 -> -12px, p=1 -> 0px

      // 3) Interactividad solo cuando ya está “natural”
      const interactive = progress > 0.92 && dist <= 8;

      // avisa al Panel para mostrar la barra docked cuando toque
      onThreadNoticeVisuals?.({ docked, progress, dockY, interactive });


      // pequeño margen para evitar casos “pegados al borde”
      const isThreadVisible =
        threadRect.bottom > adjustedTop + 4 && threadRect.top < adjustedBottom - 4;

      const showThreshold = 0.08;
      const hideThreshold = 0.02;

      const shouldRevealNotice = progress >= showThreshold;
      const shouldHideNotice = progress <= hideThreshold;

      const nextNoticeState = isThreadVisible
        ? shouldRevealNotice
          ? "show"
          : shouldHideNotice
            ? "hide"
            : noticeStateRef.current
        : "hide";

      // 👇 CLAVE: si no cambia, no hagas nada (evita “temblores”)
      if (nextNoticeState === noticeStateRef.current) return;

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
    onThreadNoticeVisuals,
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
          aspectRatio: comment.media?.aspectRatio ?? null,
          objectFit: comment.media?.objectFit ?? null,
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
          aspectRatio: item?.aspectRatio ?? null,
          objectFit: item?.objectFit ?? null,
        });
      });
    }

    return mediaSources.slice(0, 4);
  };

  const renderCommentMedia = (mediaItems = []) => {
    if (!mediaItems.length) return null;

    if (mediaItems.length === 1) {
      const item = mediaItems[0];
      return (
        <div className={styles.commentMedia} data-count="1">
          <figure
            className={`${styles.commentMediaItem} ${styles.commentMediaSingle}`.trim()}
            style={
              item.aspectRatio ? { "--media-aspect-ratio": item.aspectRatio } : undefined
            }
          >
            {item.type === "video" ? (
              <video
                src={item.url}
                className={styles.commentMediaVisual}
                style={item.objectFit ? { objectFit: item.objectFit } : undefined}
                controls
                playsInline
                muted
              ></video>
            ) : (
              <img
                src={item.url}
                alt={item.alt ?? "Contenido relacionado con el comentario"}
                className={styles.commentMediaVisual}
                style={item.objectFit ? { objectFit: item.objectFit } : undefined}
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
            <figure
              key={item.id ?? item.url}
              className={styles.commentMediaItem}
              style={
                item.aspectRatio ? { "--media-aspect-ratio": item.aspectRatio } : undefined
              }
            >
              {item.type === "video" ? (
                <video
                  src={item.url}
                  className={styles.commentMediaVisual}
                  style={item.objectFit ? { objectFit: item.objectFit } : undefined}
                  controls
                  playsInline
                  muted
                ></video>
              ) : (
                <img
                  src={item.url}
                  alt={item.alt ?? "Contenido relacionado con el comentario"}
                  className={styles.commentMediaVisual}
                  style={item.objectFit ? { objectFit: item.objectFit } : undefined}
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

  const isTargetReplied = useCallback(
    (target) => Boolean(repliedTargets[buildTargetKey(target)]),
    [repliedTargets]
  );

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
    setRepliedTargets((prev) => ({
      ...prev,
      [key]: true,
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

  const renderCommentActions = (comment, reaction) => {
    const isActive = isTargetReplied({ commentId: comment.id });

    return (
      <div className={styles.commentActions}>
        <FeedItemCommentActionButton
          isActive={isActive}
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
    const isActive = isTargetReplied({ commentId, replyId: reply.id });

    return (
      <div className={styles.commentActions}>
        <FeedItemCommentActionButton
          className={styles.commentActionButtonIconOnly}
          isActive={isActive}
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
      <section className={sectionClassName} aria-label="Comentarios">
        <p className={styles.commentEmpty}>No hay comentarios aún</p>
      </section>
    );
  }

  const renderCommentMeta = (comment, commentProfile = resolveProfileForEntry(comment)) => {
    const resolvedHandle =
      commentProfile?.handle || comment.handle || formatMention(comment.handle, comment.displayName);
    const resolvedTime = comment.relativeTime || comment.time;

    if (isCompact) {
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
            <span className={styles.commentDisplayName}>
              {commentProfile?.displayName ?? comment.displayName}
            </span>
            {comment.authorForumRole ? (
              <span className={styles.commentRoleBadge}>{comment.authorForumRole}</span>
            ) : null}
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
              resolvedOpenProfile?.(commentProfile ?? comment);
            }}
            aria-label={`Abrir perfil de ${commentProfile?.displayName ?? comment.displayName}`}
          >
            <span className={styles.commentHandle}>{resolvedHandle}</span>
          </button>
        <span aria-hidden="true">·</span>
        <span className={styles.commentTime}>{resolvedTime}</span>
        {comment.positionLabel ? (
          <span className={styles.commentPosition}>{comment.positionLabel}</span>
        ) : null}
      </div>
    );
  }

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
          <span className={styles.commentDisplayName}>
            {commentProfile?.displayName ?? comment.displayName}
          </span>
          {comment.authorForumRole ? (
            <span className={styles.commentRoleBadge}>{comment.authorForumRole}</span>
          ) : null}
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
            resolvedOpenProfile?.(commentProfile ?? comment);
          }}
          aria-label={`Abrir perfil de ${commentProfile?.displayName ?? comment.displayName}`}
        >
          <span className={styles.commentHandle}>{resolvedHandle}</span>
        </button>
        <span aria-hidden="true">·</span>
        <span className={styles.commentTime}>{resolvedTime}</span>
        {comment.positionLabel ? (
          <span className={styles.commentPosition}>{comment.positionLabel}</span>
        ) : null}
      </div>
    );
  };

  const renderCommentLink = (comment, mediaItems = []) => {
    if (!comment || mediaItems.length) {
      return null;
    }

    const links = Array.isArray(comment.attachments?.links)
      ? comment.attachments.links
      : [];
    const preview = getLinkPreviewData(links[0]);

    if (!preview) {
      return null;
    }

    return (
      <a
        className={styles.commentLinkPreview}
        href={preview.url}
        target="_blank"
        rel="noopener noreferrer"
        onClick={(event) => event.stopPropagation()}
      >
        {preview.image ? (
          <span className={styles.commentLinkMedia}>
            <img
              src={preview.image}
              alt={preview.imageAlt || preview.title}
              loading="lazy"
            />
          </span>
        ) : null}
        <span className={styles.commentLinkContent}>
          <span className={styles.commentLinkDomain}>{preview.siteName}</span>
          <span className={styles.commentLinkTitle}>{preview.title}</span>
          {preview.description ? (
            <span className={styles.commentLinkDescription}>{preview.description}</span>
          ) : null}
        </span>
      </a>
    );
  };

  const renderCommentItem = (comment) => {
    const commentProfile = resolveProfileForEntry(comment);
    const reaction =
      resolvedCommentReactions[comment.id] ?? {
        likes: comment.likes ?? 0,
        dislikes: comment.dislikes ?? 0,
        liked: false,
        disliked: false,
      };

    const isThreadActive = activeCommentId === comment.id;
    const replies = getRepliesForComment(comment);
    const mediaItems = comment?.mediaItems ?? mapCommentMediaItems(comment);

    return (
      <li key={comment.id} className={styles.commentListItem}>
        <div
          className={`${styles.commentItem} ${isThreadActive ? styles.commentItemActive : ""}`.trim()}
          role="button"
          tabIndex={0}
          aria-pressed={isThreadActive}
          data-comment-id={comment.id}
          onClick={() => handleCommentSelect(comment.id)}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              handleCommentSelect(comment.id);
            }
          }}
          ref={isThreadActive ? activeCommentRef : null}
        >
          <button
            type="button"
            className={`${styles.commentAvatar} ${styles.commentAvatarButton}`.trim()}
            onClick={(event) => {
              event.stopPropagation();
              resolvedOpenProfile?.(commentProfile ?? comment);
            }}
            aria-label={`Abrir perfil de ${
              commentProfile?.displayName ?? comment.displayName ?? comment.handle ?? "la cuenta"
            }`}
          >
            <CommentAvatar
              avatarUrl={commentProfile?.avatarUrl ?? comment.avatarUrl}
              initials={commentProfile?.initials ?? comment.initials}
              displayName={commentProfile?.displayName ?? comment.displayName}
              handle={commentProfile?.handle ?? comment.handle}
            />
          </button>
          <div className={styles.commentBody}>
            {renderCommentMeta(comment, commentProfile)}
            <p className={styles.commentText}>{comment.text}</p>
            {renderCommentMedia(mediaItems)}
            {renderCommentLink(comment, mediaItems)}
            <div className={styles.commentFooter}>
              {renderCommentActions(comment, reaction)}
            </div>
            {activeReplyTarget?.commentId === comment.id && !activeReplyTarget?.replyId
              ? renderInlineComposer({ commentId: comment.id }, "Responder a este comentario...")
              : null}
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
            onAction={(e) => {
              e.stopPropagation();
              onDismissThreadNotice?.();
            }}
            animated
          />
        ) : null}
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
              const replyProfile = resolveProfileForEntry(reply);
              const replyReaction =
                resolvedReplyReactions[comment.id]?.[reply.id] ?? {
                  likes: reply.likes ?? 0,
                  dislikes: reply.dislikes ?? 0,
                  liked: false,
                  disliked: false,
                };

              const replyMediaItems = reply?.mediaItems ?? mapCommentMediaItems(reply);

              return (
                <li key={reply.id} className={styles.commentReplyListItem}>
                  <div className={`${styles.commentItem} ${styles.commentReplyItem}`.trim()}>
                    <button
                      type="button"
                      className={`${styles.commentAvatar} ${styles.commentReplyAvatar} ${styles.commentAvatarButton}`.trim()}
                      onClick={(event) => {
                        event.stopPropagation();
                        resolvedOpenProfile?.(replyProfile ?? reply);
                      }}
                      aria-label={`Abrir perfil de ${
                        replyProfile?.displayName ?? reply.displayName ?? reply.handle ?? "la cuenta"
                      }`}
                    >
                      <CommentAvatar
                        avatarUrl={replyProfile?.avatarUrl ?? reply.avatarUrl}
                        initials={replyProfile?.initials ?? reply.initials}
                        displayName={replyProfile?.displayName ?? reply.displayName}
                        handle={replyProfile?.handle ?? reply.handle}
                      />
                    </button>
                    <div className={`${styles.commentBody} ${styles.commentReplyBody}`.trim()}>
                      {renderCommentMeta(reply, replyProfile)}
                      <p className={styles.commentText}>{reply.text}</p>
                      {renderCommentMedia(replyMediaItems)}
                      {renderCommentLink(reply, replyMediaItems)}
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
    <section className={listSectionClassName} aria-label="Comentarios">
      <div className={styles.commentListWrapper}>
        <ul className={styles.commentList}>
          {normalizedComments.map((comment) => renderCommentItem(comment))}
        </ul>
      </div>
    </section>
  );
}


export default function FeedItemComments({
  comments = [],
  threadContextValue,
  useThreadProvider = false,
  ...props
}) {
  const content = <FeedItemCommentsContent comments={comments} {...props} />;

  if (useThreadProvider) {
    return <PostThreadProvider value={threadContextValue}>{content}</PostThreadProvider>;
  }

  return content;
}
