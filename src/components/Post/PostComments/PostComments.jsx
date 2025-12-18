import { useMemo } from "react";

import CommentActionButton from "../CommentActionButton";

import styles from "./PostComments.module.css";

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
}) {
  const resolvedCommentReactions = commentReactions ?? {};
  const resolvedReplyReactions = replyReactions ?? {};

  const activeComment = useMemo(() => {
    if (selectedComment) return selectedComment;
    if (selectedCommentId) {
      return comments.find((comment) => comment.id === selectedCommentId) ?? null;
    }

    return null;
  }, [comments, selectedComment, selectedCommentId]);

  const activeCommentId = activeComment?.id ?? null;

  const hasComments = comments.length > 0;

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

    const gridClassName = `${styles.commentMediaGrid} ${
      mediaItems.length === 3 ? styles.commentMediaGridThree : ""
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


  const getRepliesForComment = (comment) => {
    if (!comment) return [];

    if (activeCommentId === comment.id && selectedReplies.length > 0) {
      return selectedReplies;
    }

    return Array.isArray(comment.replies) ? comment.replies : [];
  };

  const getReplyCount = (comment) => {
    const repliesForCount =
      activeCommentId === comment?.id && selectedReplies.length > 0
        ? selectedReplies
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

  const renderCommentActions = (comment, reaction, isThreadActive) => {

    return (
      <div className={styles.commentActions}>
        <CommentActionButton
          isActive={isThreadActive}
          icon="fa-regular fa-comment-dots"
          activeIcon="fa-solid fa-comment-dots"
          count={getReplyCount(comment)}
          label={isThreadActive ? "Cerrar hilo de respuestas" : "Abrir hilo de respuestas"}
          onClick={(e) => {
            e.stopPropagation();
            handleCommentSelect(comment.id);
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
          onClick={() => onReplySelect?.({ commentId, replyId: reply.id })}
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
      <span className={styles.commentTime}>{comment.relativeTime ?? comment.time}</span>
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
        <button
          type="button"
          className={`${styles.commentItem} ${isThreadActive ? styles.commentItemActive : ""}`.trim()}
          onClick={() => handleCommentSelect(comment.id)}
          aria-pressed={isThreadActive}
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
          </div>
        </button>

        {isThreadActive ? renderInlineReplies(comment, replies) : null}
      </li>
    );
  };

  const renderInlineReplies = (comment, replies) => {
    const totalReplies = replies.length;
    const threadLabel = totalReplies === 1 ? "1 respuesta" : `${totalReplies} respuestas`;

    return (
      <div className={styles.commentInlineThread} aria-label={`Respuestas a ${comment.displayName}`}>
        <div className={styles.commentThreadToolbar}>
          <span className={styles.commentThreadLabel}>{threadLabel}</span>
          <button
            type="button"
            className={styles.commentThreadCloseButton}
            onClick={(event) => {
              event.stopPropagation();
              handleCommentSelect(null);
            }}
          >
            <i className="fa-solid fa-xmark" aria-hidden="true"></i>
            <span>Ocultar hilo</span>
          </button>
        </div>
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
        <ul className={styles.commentList}>{comments.map((comment) => renderCommentItem(comment))}</ul>
      </div>
    </section>
  );
}
