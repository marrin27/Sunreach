import { useMemo } from "react";

import IconButton from "../../IconButton";
import CommentActionButton from "../CommentActionButton";

import styles from "./PostComments.module.css";
import { formatNumber } from "../../../shared/utils/date";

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


  const repliesToRender =
    selectedReplies.length > 0
      ? selectedReplies
      : activeComment?.replies && Array.isArray(activeComment.replies)
        ? activeComment.replies
        : [];

  const handleCommentSelect = (commentId) => {
    onSelectComment?.(commentId);
  };

  const renderCommentActions = (comment, reaction, isThreadActive) => {
    const totalReplies = comment.replies?.length ?? 0;

    return (
      <div className={styles.commentActions}>
        <CommentActionButton
          isActive={isThreadActive}
          icon="fa-regular fa-comment-dots"
          activeIcon="fa-solid fa-comment-dots"
          label={`Respuestas (${formatNumber(totalReplies)})`}
          title={`Respuestas (${formatNumber(totalReplies)})`}
          count={totalReplies}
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

  const renderEvidenceAttachments = (comment) => renderCommentMedia(comment);

  if (!activeComment) {
    if (!hasComments) {
      return (
        <section className={styles.commentsSection} aria-label="Comentarios">
          <p className={styles.commentEmpty}>No hay comentarios aún</p>
        </section>
      );
    }

    return (
      <section className={`${styles.commentsSection} ${styles.commentThreadSection}`.trim()} aria-label="Comentarios">
        <p className={styles.commentEmpty}>Selecciona un comentario para ver el hilo completo</p>
      </section>
    );
  }

  const reaction =
    resolvedCommentReactions[activeComment.id] ?? {
      likes: activeComment.likes ?? 0,
      dislikes: activeComment.dislikes ?? 0,
      liked: false,
      disliked: false,
    };

  const renderReplies = () => {
    if (!repliesToRender.length) {
      return <p className={styles.commentEmpty}>No hay respuestas aún</p>;
    }

    return (
      <div className={styles.commentThreadReplies} aria-label="Respuestas al comentario">
        <ul className={styles.commentReplyList}>
          {repliesToRender.map((reply) => {
            const replyReaction =
              resolvedReplyReactions[activeComment.id]?.[reply.id] ?? {
                likes: reply.likes ?? 0,
                dislikes: reply.dislikes ?? 0,
                liked: false,
                disliked: false,
              };

            return (
              <li key={reply.id} className={styles.commentReplyListItem}>
                <CommentAvatar
                  className={styles.commentReplyAvatar}
                  avatarUrl={reply.avatarUrl}
                  initials={reply.initials}
                  displayName={reply.displayName}
                  handle={reply.handle}
                />
                <div className={styles.commentReplyItemBody}>
                  <div className={styles.commentMeta}>
                    <button
                      type="button"
                      className={styles.commentDisplayNameButton}
                      onClick={(event) => {
                        event.stopPropagation();
                        onOpenProfile?.(reply);
                      }}
                      aria-label={`Abrir perfil de ${reply.displayName}`}
                    >
                      <span className={styles.commentDisplayName}>{reply.displayName}</span>
                    </button>
                    {reply.isVerified ? (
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
                        onOpenProfile?.(reply);
                      }}
                      aria-label={`Abrir perfil de ${reply.displayName}`}
                    >
                      <span className={styles.commentHandle}>
                        {reply.handle || formatMention(reply.handle, reply.displayName)}
                      </span>
                    </button>
                    <span aria-hidden="true">·</span>
                    <span className={styles.commentTime}>{reply.relativeTime ?? reply.time}</span>
                  </div>

                  <p className={styles.commentText}>{reply.text}</p>
                  {renderReplyActions(activeComment.id, reply, replyReaction)}
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    );
  };

  return (
    <section
      className={`${styles.commentsSection} ${styles.commentThreadSection}`}
      aria-label="Respuestas del comentario seleccionado"
    >
      <header className={styles.commentThreadHeader}>
        <IconButton
          className={styles.commentThreadBackButton}
          icon="fa-solid fa-arrow-left"
          label="Volver a los comentarios"
          title="Volver a los comentarios"
          onClick={() => handleCommentSelect(null)}
        />
        <h3 className={`${styles.commentsTitle} ${styles.commentThreadTitle}`}>Respuestas</h3>
        {onReplySelect ? (
          <button
            type="button"
            className={styles.commentThreadReplyButton}
            onClick={() => onReplySelect({ commentId: activeComment.id, replyId: null })}
          >
            Responder
          </button>
        ) : null}
      </header>

      <article className={styles.commentThreadFocus} aria-label="Comentario seleccionado">
        <button
          type="button"
          className={`${styles.commentAvatar} ${styles.commentAvatarButton} rounded-circle`}
          onClick={(event) => {
            event.stopPropagation();
            onOpenProfile?.(activeComment);
          }}
          aria-label={`Abrir perfil de ${activeComment.displayName}`}
        >
          <CommentAvatar
            avatarUrl={activeComment.avatarUrl}
            initials={activeComment.initials}
            displayName={activeComment.displayName}
            handle={activeComment.handle}
          />
        </button>
        <div className={`${styles.commentBody} ${styles.commentThreadFocusBody}`}>
          <div className={styles.commentMeta}>
            <button
              type="button"
              className={styles.commentDisplayNameButton}
              onClick={(event) => {
                event.stopPropagation();
                onOpenProfile?.(activeComment);
              }}
              aria-label={`Abrir perfil de ${activeComment.displayName}`}
            >
              <span className={styles.commentDisplayName}>{activeComment.displayName}</span>
            </button>
            {activeComment.isVerified ? (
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
                onOpenProfile?.(activeComment);
              }}
              aria-label={`Abrir perfil de ${activeComment.displayName}`}
            >
              <span className={styles.commentHandle}>
                {activeComment.handle || formatMention(activeComment.handle, activeComment.displayName)}
              </span>
            </button>
            <span aria-hidden="true">·</span>
            <span className={styles.commentTime}>{activeComment.time ?? activeComment.relativeTime}</span>
          </div>
          <p className={styles.commentText}>{activeComment.text}</p>
          {renderEvidenceAttachments(activeComment)}
          <div className={styles.commentFooter}>
            {renderCommentActions(activeComment, reaction, true)}
          </div>
        </div>
      </article>

      {renderReplies()}
    </section>
  );
}
