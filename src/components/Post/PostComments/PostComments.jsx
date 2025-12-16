import { useMemo } from "react";

import IconButton from "../../IconButton";
import TagChip from "../../TagChip";
import CommentActionButton from "../CommentActionButton";

import styles from "./PostComments.module.css";
import { formatNumber } from "../../../shared/utils/date";

const CURRENT_USER_INITIALS = "TU";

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
    return comments.find((comment) => comment.id === selectedCommentId) ?? null;
  }, [comments, selectedComment, selectedCommentId]);

  const repliesToRender =
    selectedReplies.length > 0
      ? selectedReplies
      : activeComment?.replies && Array.isArray(activeComment.replies)
        ? activeComment.replies
        : [];

  const handleCommentSelect = (commentId) => {
    onSelectComment?.(commentId);
  };

  const handleCommentKeyDown = (e, commentId) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      handleCommentSelect(commentId);
    }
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

  const renderEvidenceAttachments = (comment) => {
    const mediaItems = comment?.attachments?.media ?? [];

    if (!mediaItems.length) {
      return null;
    }

    return (
      <div className={styles.commentEvidence}>
        <div
          className={`${styles.commentEvidenceMedia} ${
            mediaItems.length > 1 ? styles.commentEvidenceMediaGrid : ""
          }`.trim()}
          data-count={mediaItems.length}
        >
          {mediaItems.map((item) => (
            <figure key={item.id ?? item.url} className={styles.commentEvidenceMediaItem}>
              {item.type === "video" ? (
                <video
                  src={item.url}
                  className={styles.commentEvidenceVisual}
                  controls
                  playsInline
                  muted
                ></video>
              ) : (
                <img
                  src={item.url}
                  alt={item.alt ?? "Adjunto multimedia"}
                  className={styles.commentEvidenceVisual}
                  loading="lazy"
                />
              )}
              {item.alt ? (
                <figcaption className={styles.commentEvidenceCaption}>{item.alt}</figcaption>
              ) : null}
            </figure>
          ))}
        </div>
      </div>
    );
  };

  const renderCommentList = () => {
    const emptyMessage = "Sé el primero en comentar";

    return (
      <section
        className={`${styles.commentsSection} ${styles.commentListSection} tw-flex tw-flex-col tw-gap-6`}
        aria-label="Comentarios de la noticia"
      >
        <header className={styles.commentsHeader}>
          <h3 className={styles.commentsTitle}>Comentarios</h3>
        </header>

        <div className={styles.commentListWrapper}>
          {comments.length > 0 ? (
            <ul className={styles.commentList}>
              {comments.map((comment) => {
                const reaction =
                  resolvedCommentReactions[comment.id] ?? {
                    likes: comment.likes ?? 0,
                    dislikes: comment.dislikes ?? 0,
                    liked: false,
                    disliked: false,
                  };
                const totalReplies = comment.replies?.length ?? 0;
                const isThreadActive = selectedCommentId === comment.id;

                return (
                  <li key={comment.id} className={styles.commentItem}>
                    <div className={styles.commentItemSurface}>
                      <button
                        type="button"
                        className={`${styles.commentAvatar} ${styles.commentAvatarButton} rounded-circle`}
                        onClick={(event) => {
                          event.stopPropagation();
                          onOpenProfile?.(comment);
                        }}
                        aria-label={`Abrir perfil de ${comment.displayName}`}
                      >
                        <CommentAvatar
                          avatarUrl={comment.avatarUrl}
                          initials={comment.initials}
                          displayName={comment.displayName}
                          handle={comment.handle}
                        />
                      </button>
                      <div
                        className={combineClassNames(
                          styles.commentBody,
                          comment.mode === "discursion" ? styles.commentBodyDiscussion : ""
                        )}
                        onClick={() => handleCommentSelect(comment.id)}
                        role="button"
                        tabIndex={0}
                        onKeyDown={(e) => handleCommentKeyDown(e, comment.id)}
                        aria-pressed={isThreadActive}
                      >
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
                            <span className={styles.commentHandle}>{comment.handle}</span>
                          </button>
                          <span aria-hidden="true">·</span>
                          <span className={styles.commentTime}>{comment.time ?? comment.relativeTime}</span>
                          {comment.mode === "discursion" ? (
                            <TagChip
                              label={comment.intent === "refutar" ? "Refutación" : "Aclaración"}
                              variant="static"
                              size="sm"
                            />
                          ) : null}
                          {comment.attachmentCount ? (
                            <TagChip
                              label={`${comment.attachmentCount} adjunto${
                                comment.attachmentCount === 1 ? "" : "s"
                              }`}
                              variant="mono"
                              size="sm"
                            />
                          ) : null}
                        </div>
                        <p className={styles.commentText}>{comment.text}</p>
                        {renderEvidenceAttachments(comment)}
                        <div className={styles.commentFooter}>
                          <div className={styles.commentReactions}>
                            <span className={styles.commentReaction}>
                              <i className="fa-regular fa-thumbs-up" aria-hidden="true"></i>
                              <span>{reaction.likes ?? 0}</span>
                            </span>
                            <span className={styles.commentReaction}>
                              <i className="fa-regular fa-thumbs-down" aria-hidden="true"></i>
                              <span>{reaction.dislikes ?? 0}</span>
                            </span>
                          </div>
                          {renderCommentActions(comment, reaction, isThreadActive)}
                        </div>
                        {totalReplies > 0 ? (
                          <ul className={styles.commentReplyPreview}>
                            {comment.replies.slice(0, 2).map((reply) => (
                              <li key={reply.id} className={styles.commentReplyItem}>
                                <CommentAvatar
                                  className={styles.commentReplyAvatar}
                                  avatarUrl={reply.avatarUrl}
                                  initials={reply.initials ?? CURRENT_USER_INITIALS}
                                  displayName={reply.displayName}
                                  handle={reply.handle}
                                />
                                <div className={styles.commentReplyContent}>
                                  <div className={styles.commentReplyHeader}>
                                    <span className={styles.commentReplyDisplayName}>{reply.displayName}</span>
                                    <span className={styles.commentReplyHandle}>{reply.handle}</span>
                                    <span className={styles.commentReplyTime}>{
                                      reply.time ?? reply.relativeTime
                                    }</span>
                                  </div>
                                  <p className={styles.commentReplyText}>{reply.text}</p>
                                </div>
                              </li>
                            ))}
                          </ul>
                        ) : null}
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          ) : (
            <p className={styles.commentEmpty}>{emptyMessage}</p>
          )}
        </div>
      </section>
    );
  };

  if (!activeComment) {
    return renderCommentList();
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
              <span className={styles.commentHandle}>{activeComment.handle}</span>
            </button>
            <span aria-hidden="true">·</span>
            <span className={styles.commentTime}>{activeComment.time ?? activeComment.relativeTime}</span>
            {activeComment.mode === "discursion" ? (
              <TagChip
                label={activeComment.intent === "refutar" ? "Refutación" : "Aclaración"}
                variant="static"
                size="sm"
              />
            ) : null}
            {activeComment.attachmentCount ? (
              <TagChip
                label={`${activeComment.attachmentCount} adjunto${
                  activeComment.attachmentCount === 1 ? "" : "s"
                }`}
                variant="mono"
                size="sm"
              />
            ) : null}
          </div>
          <p className={styles.commentText}>{activeComment.text}</p>
          {renderEvidenceAttachments(activeComment)}
          <div className={styles.commentFooter}>
            <div className={styles.commentReactions}>
              <span className={styles.commentReaction}>
                <i className="fa-regular fa-thumbs-up" aria-hidden="true"></i>
                <span>{reaction.likes ?? 0}</span>
              </span>
              <span className={styles.commentReaction}>
                <i className="fa-regular fa-thumbs-down" aria-hidden="true"></i>
                <span>{reaction.dislikes ?? 0}</span>
              </span>
            </div>
            {renderCommentActions(activeComment, reaction, true)}
          </div>
        </div>
      </article>

      {renderReplies()}
    </section>
  );
}
