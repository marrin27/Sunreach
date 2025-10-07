import { useEffect, useMemo, useRef, useState } from "react";

import styles from "./Post.module.css";
import { formatNumber, formatRelativeTime } from "../../shared/utils/date";

const CURRENT_USER_INITIALS = "TU";
const CURRENT_USER_DISPLAY_NAME = "Redacción 24/7";
const CURRENT_USER_HANDLE = "@tu_redaccion";

function assignRef(node, forwardedRef) {
  if (!forwardedRef) return;
  if (typeof forwardedRef === "function") {
    forwardedRef(node);
  } else {
    forwardedRef.current = node;
  }
}

function buildReactionState(comments = []) {
  return comments.reduce((accumulator, comment) => {
    accumulator[comment.id] = {
      likes: comment.likes ?? 0,
      dislikes: comment.dislikes ?? 0,
      liked: false,
      disliked: false,
    };
    return accumulator;
  }, {});
}

export default function PostComments({
  comments = [],
  composerRef,
  onVisibilityChange,
  value,
  onValueChange,
  onSubmit,
}) {
  const [internalValue, setInternalValue] = useState("");
  const [commentReactions, setCommentReactions] = useState(() =>
    buildReactionState(comments)
  );
  const [activeReplyId, setActiveReplyId] = useState(null);
  const [replyDrafts, setReplyDrafts] = useState({});
  const [userReplies, setUserReplies] = useState({});
  const composerContainerRef = useRef(null);
  const replyRefs = useRef({});

  const commentValue = useMemo(
    () => (typeof value === "string" ? value : internalValue),
    [value, internalValue]
  );

  useEffect(() => {
    setCommentReactions(buildReactionState(comments));
  }, [comments]);

  useEffect(() => {
    if (!composerContainerRef.current || typeof onVisibilityChange !== "function") {
      return undefined;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        const [entry] = entries;
        onVisibilityChange(entry?.isIntersecting ?? false);
      },
      { threshold: 0.3 }
    );

    observer.observe(composerContainerRef.current);

    return () => {
      observer.disconnect();
    };
  }, [onVisibilityChange]);

  useEffect(() => {
    if (!activeReplyId) return;

    const replyNode = replyRefs.current[activeReplyId];
    replyNode?.focus();
  }, [activeReplyId]);

  const handleChange = (event) => {
    const nextValue = event.target.value;

    if (typeof onValueChange === "function") {
      onValueChange(nextValue);
    } else {
      setInternalValue(nextValue);
    }
  };

  const handleComposerSubmit = (event) => {
    event.preventDefault();

    if (!commentValue.trim()) {
      return;
    }

    if (typeof onSubmit === "function") {
      onSubmit(commentValue.trim());
    }

    if (typeof onValueChange === "function") {
      onValueChange("");
    } else {
      setInternalValue("");
    }
  };

  const handleReaction = (commentId, type) => {
    setCommentReactions((previous) => {
      const current = previous[commentId];
      if (!current) {
        return previous;
      }

      const next = { ...previous };

      if (type === "likes") {
        const nextLiked = !current.liked;
        const nextDisliked = nextLiked && current.disliked ? false : current.disliked;

        next[commentId] = {
          ...current,
          liked: nextLiked,
          likes: Math.max(current.likes + (nextLiked ? 1 : -1), 0),
          disliked: nextDisliked,
          dislikes: nextDisliked
            ? Math.max(current.dislikes - 1, 0)
            : current.dislikes,
        };

        return next;
      }

      if (type === "dislikes") {
        const nextDisliked = !current.disliked;
        const nextLiked = nextDisliked && current.liked ? false : current.liked;

        next[commentId] = {
          ...current,
          disliked: nextDisliked,
          dislikes: Math.max(current.dislikes + (nextDisliked ? 1 : -1), 0),
          liked: nextLiked,
          likes: nextLiked ? Math.max(current.likes - 1, 0) : current.likes,
        };

        return next;
      }

      if (type === "retweets") {
        return next;
      }

      return previous;
    });
  };

  const handleReplyToggle = (commentId) => {
    setActiveReplyId((previous) => (previous === commentId ? null : commentId));
    setReplyDrafts((previous) => ({
      ...previous,
      [commentId]: previous[commentId] ?? "",
    }));
  };

  const handleReplyChange = (commentId, nextValue) => {
    setReplyDrafts((previous) => ({
      ...previous,
      [commentId]: nextValue,
    }));
  };

  const handleReplySubmit = (event, commentId) => {
    event.preventDefault();

    const draft = (replyDrafts[commentId] ?? "").trim();
    if (!draft) {
      return;
    }

    const newReply = {
      id: `${commentId}-reply-${Date.now()}`,
      displayName: CURRENT_USER_DISPLAY_NAME,
      handle: CURRENT_USER_HANDLE,
      initials: CURRENT_USER_INITIALS,
      text: draft,
      postedAt: new Date().toISOString(),
    };

    setUserReplies((previous) => ({
      ...previous,
      [commentId]: [...(previous[commentId] ?? []), newReply],
    }));

    setReplyDrafts((previous) => ({
      ...previous,
      [commentId]: "",
    }));

    setActiveReplyId(null);
  };

  return (
    <section
      className={`${styles.commentsSection} tw-flex tw-flex-col tw-gap-6`}
      aria-label="Comentarios de la noticia"
    >
      <header className={styles.commentsHeader}>
        <h3 className={styles.commentsTitle}>Comentarios</h3>
        <span className={styles.commentsCount}>
          {comments.length === 1 ? "1 comentario" : `${comments.length} comentarios`}
        </span>
      </header>

      <form
        ref={composerContainerRef}
        className={`${styles.commentComposer} flex items-start gap-3`}
        onSubmit={handleComposerSubmit}
      >
        <span className={`${styles.commentAvatar} rounded-circle`} aria-hidden="true">
          {CURRENT_USER_INITIALS}
        </span>
        <div className={styles.commentField}>
          <textarea
            ref={(node) => assignRef(node, composerRef)}
            className={styles.commentInput}
            placeholder="Escribe un comentario público..."
            value={commentValue}
            onChange={handleChange}
            aria-label="Escribe un comentario público"
          ></textarea>
          <div className={styles.commentSubmitRow}>
            <button
              type="submit"
              className={styles.commentSubmit}
              disabled={!commentValue.trim()}
            >
              Responder
            </button>
          </div>
        </div>
      </form>

      <div className={styles.commentListWrapper}>
        {comments.length > 0 ? (
          <ul className={styles.commentList}>
            {comments.map((comment) => {
              const reaction =
                commentReactions[comment.id] ??
                {
                  likes: comment.likes ?? 0,
                  dislikes: comment.dislikes ?? 0,
                  liked: false,
                  disliked: false,
                };

              const authoredReplies = userReplies[comment.id] ?? [];
              const baseReplies = (comment.replies ?? []).map((reply) => ({
                ...reply,
                relativeTime: reply.time ?? formatRelativeTime(reply.postedAt),
              }));

              const combinedReplies = [
                ...baseReplies,
                ...authoredReplies.map((reply) => ({
                  ...reply,
                  relativeTime: formatRelativeTime(reply.postedAt),
                })),
              ];

              const replyDraft = replyDrafts[comment.id] ?? "";
              const isReplying = activeReplyId === comment.id;

              return (
                <li key={comment.id} className={styles.commentItem}>
                  <span className={`${styles.commentAvatar} rounded-circle`} aria-hidden="true">
                    {comment.initials}
                  </span>
                  <div className={styles.commentBody}>
                    <div className={styles.commentMeta}>
                      <span className={styles.commentDisplayName}>{comment.displayName}</span>
                      {comment.isVerified ? (
                        <i
                          className={`fa-solid fa-circle-check ${styles.commentVerifiedIcon}`}
                          aria-label="Cuenta verificada"
                        ></i>
                      ) : null}
                      <span className={styles.commentHandle}>{comment.handle}</span>
                      <span aria-hidden="true">·</span>
                      <span className={styles.commentTime}>{comment.time}</span>
                    </div>
                    <p className={styles.commentText}>{comment.text}</p>
                    <div className={styles.commentActions}>
                      <button
                        type="button"
                        className={`${styles.commentActionButton} ${
                          reaction.liked ? styles.commentActionButtonActive : ""
                        }`}
                        aria-label={`Me gusta (${formatNumber(reaction.likes)})`}
                        aria-pressed={reaction.liked}
                        data-action="likes"
                        onClick={(event) => {
                          event.stopPropagation();
                          handleReaction(comment.id, "likes");
                        }}
                      >
                        <i
                          className={`${
                            reaction.liked
                              ? "fa-solid fa-thumbs-up"
                              : "fa-regular fa-thumbs-up"
                          }`}
                          aria-hidden="true"
                        ></i>
                        <span>{formatNumber(reaction.likes)}</span>
                      </button>
                      <button
                        type="button"
                        className={`${styles.commentActionButton} ${
                          reaction.disliked ? styles.commentActionButtonActive : ""
                        }`}
                        aria-label={`No me gusta (${formatNumber(reaction.dislikes)})`}
                        aria-pressed={reaction.disliked}
                        data-action="dislikes"
                        onClick={(event) => {
                          event.stopPropagation();
                          handleReaction(comment.id, "dislikes");
                        }}
                      >
                        <i
                          className={`${
                            reaction.disliked
                              ? "fa-solid fa-thumbs-down"
                              : "fa-regular fa-thumbs-down"
                          }`}
                          aria-hidden="true"
                        ></i>
                        <span>{formatNumber(reaction.dislikes)}</span>
                      </button>
                      <button
                        type="button"
                        className={styles.commentSecondaryAction}
                        onClick={(event) => {
                          event.stopPropagation();
                          handleReplyToggle(comment.id);
                        }}
                        aria-expanded={isReplying}
                      >
                        Responder
                      </button>
                    </div>

                    {isReplying ? (
                      <form
                        className={styles.commentReplyComposer}
                        onSubmit={(event) => handleReplySubmit(event, comment.id)}
                      >
                        <span className={`${styles.commentReplyAvatar} rounded-circle`} aria-hidden="true">
                          {CURRENT_USER_INITIALS}
                        </span>
                        <div className={styles.commentReplyField}>
                          <textarea
                            ref={(node) => {
                              if (!node) {
                                delete replyRefs.current[comment.id];
                                return;
                              }
                              replyRefs.current[comment.id] = node;
                            }}
                            className={styles.commentReplyTextarea}
                            placeholder={`Responder a ${comment.displayName}`}
                            value={replyDraft}
                            onChange={(event) =>
                              handleReplyChange(comment.id, event.target.value)
                            }
                            aria-label={`Responder a ${comment.displayName}`}
                          ></textarea>
                          <div className={styles.commentReplyActions}>
                            <button
                              type="button"
                              className={styles.commentReplyCancel}
                              onClick={() => setActiveReplyId(null)}
                            >
                              Cancelar
                            </button>
                            <button
                              type="submit"
                              className={styles.commentReplySubmit}
                              disabled={!replyDraft.trim()}
                            >
                              Responder
                            </button>
                          </div>
                        </div>
                      </form>
                    ) : null}

                    {combinedReplies.length > 0 ? (
                      <ul className={styles.commentReplyList}>
                        {combinedReplies.map((reply) => (
                          <li key={reply.id} className={styles.commentReplyItem}>
                            <span
                              className={`${styles.commentReplyAvatar} rounded-circle`}
                              aria-hidden="true"
                            >
                              {reply.initials ?? CURRENT_USER_INITIALS}
                            </span>
                            <div className={styles.commentReplyBody}>
                              <div className={styles.commentReplyMeta}>
                                <span className={styles.commentReplyDisplayName}>
                                  {reply.displayName}
                                </span>
                                <span className={styles.commentReplyHandle}>{reply.handle}</span>
                                <span aria-hidden="true">·</span>
                                <span className={styles.commentReplyTime}>
                                  {reply.relativeTime ?? reply.time}
                                </span>
                              </div>
                              <p className={styles.commentReplyText}>{reply.text}</p>
                            </div>
                          </li>
                        ))}
                      </ul>
                    ) : null}
                  </div>
                </li>
              );
            })}
          </ul>
        ) : (
          <p className={styles.commentEmpty}>Sé el primero en comentar</p>
        )}
      </div>
    </section>
  );
}
