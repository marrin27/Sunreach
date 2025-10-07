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

function buildReplyCollection(comment, authoredReplies) {
  const baseReplies = (comment.replies ?? []).map((reply) => ({
    ...reply,
    relativeTime: reply.time ?? formatRelativeTime(reply.postedAt),
  }));

  const userReplies = (authoredReplies ?? []).map((reply) => ({
    ...reply,
    relativeTime: formatRelativeTime(reply.postedAt),
  }));

  return [...baseReplies, ...userReplies];
}

export default function PostComments({
  post,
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
  const [userSubcomments, setUserSubcomments] = useState({});
  const [subcommentDrafts, setSubcommentDrafts] = useState({});
  const [selectedCommentId, setSelectedCommentId] = useState(null);
  const composerContainerRef = useRef(null);
  const threadComposerRef = useRef(null);

  const commentValue = useMemo(
    () => (typeof value === "string" ? value : internalValue),
    [value, internalValue]
  );

  const selectedComment = useMemo(
    () => comments.find((comment) => comment.id === selectedCommentId) ?? null,
    [comments, selectedCommentId]
  );

  useEffect(() => {
    setCommentReactions(buildReactionState(comments));
  }, [comments]);

  useEffect(() => {
    if (
      !composerContainerRef.current ||
      typeof onVisibilityChange !== "function"
    ) {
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
    if (selectedCommentId && !selectedComment) {
      setSelectedCommentId(null);
    }
  }, [selectedCommentId, selectedComment]);

  useEffect(() => {
    if (!selectedCommentId) return;

    threadComposerRef.current?.focus();
  }, [selectedCommentId]);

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
        const nextDisliked =
          nextLiked && current.disliked ? false : current.disliked;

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
        const nextLiked =
          nextDisliked && current.liked ? false : current.liked;

        next[commentId] = {
          ...current,
          disliked: nextDisliked,
          dislikes: Math.max(current.dislikes + (nextDisliked ? 1 : -1), 0),
          liked: nextLiked,
          likes: nextLiked ? Math.max(current.likes - 1, 0) : current.likes,
        };

        return next;
      }

      return previous;
    });
  };

  const handleCommentSelect = (commentId) => {
    setSelectedCommentId(commentId);
    setSubcommentDrafts((previous) => ({
      ...previous,
      [commentId]: previous[commentId] ?? "",
    }));
  };

  const handleCommentKeyDown = (event, commentId) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      handleCommentSelect(commentId);
    }
  };

  const handleThreadClose = () => {
    setSelectedCommentId(null);
  };

  const handleSubcommentChange = (commentId, nextValue) => {
    setSubcommentDrafts((previous) => ({
      ...previous,
      [commentId]: nextValue,
    }));
  };

  const handleSubcommentSubmit = (event, commentId) => {
    event.preventDefault();

    const draft = (subcommentDrafts[commentId] ?? "").trim();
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

    setUserSubcomments((previous) => ({
      ...previous,
      [commentId]: [...(previous[commentId] ?? []), newReply],
    }));

    setSubcommentDrafts((previous) => ({
      ...previous,
      [commentId]: "",
    }));
  };

  const renderCommentActions = (comment, reaction, isThreadActive) => {
    const authoredReplies = userSubcomments[comment.id] ?? [];
    const totalReplies = (comment.replies?.length ?? 0) + authoredReplies.length;

    return (
      <div className={styles.commentActions}>
        <button
          type="button"
          className={`${styles.commentActionButton} ${
            isThreadActive ? styles.commentActionButtonActive : ""
          }`}
          aria-label={`Subcomentarios (${formatNumber(totalReplies)})`}
          aria-pressed={isThreadActive}
          onClick={(event) => {
            event.stopPropagation();
            handleCommentSelect(comment.id);
          }}
          onKeyDown={(event) => event.stopPropagation()}
          data-action="thread"
        >
          <i
            className={`${
              isThreadActive
                ? "fa-solid fa-comment-dots"
                : "fa-regular fa-comment-dots"
            } ${styles.commentActionIcon}`}
            aria-hidden="true"
          ></i>
          <span>{formatNumber(totalReplies)}</span>
        </button>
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
            } ${styles.commentActionIcon}`}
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
            } ${styles.commentActionIcon}`}
            aria-hidden="true"
          ></i>
          <span>{formatNumber(reaction.dislikes)}</span>
        </button>
      </div>
    );
  };

  const renderCommentList = () => (
    <>
      <form
        ref={composerContainerRef}
        className={`${styles.commentComposer} flex items-start gap-3`}
        onSubmit={handleComposerSubmit}
      >
        <span
          className={`${styles.commentAvatar} rounded-circle`}
          aria-hidden="true"
        >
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
              Comentar
            </button>
          </div>
        </div>
      </form>

      <div className={styles.commentListWrapper}>
        {comments.length > 0 ? (
          <ul className={styles.commentList}>
            {comments.map((comment) => {
              const reaction =
                commentReactions[comment.id] ?? {
                  likes: comment.likes ?? 0,
                  dislikes: comment.dislikes ?? 0,
                  liked: false,
                  disliked: false,
                };
              const isThreadActive = selectedCommentId === comment.id;

              return (
                <li key={comment.id} className={styles.commentItem}>
                  <span
                    className={`${styles.commentAvatar} rounded-circle`}
                    aria-hidden="true"
                  >
                    {comment.initials}
                  </span>
                  <div className={styles.commentBody}>
                    <div
                      className={styles.commentInteractiveArea}
                      role="button"
                      tabIndex={0}
                      onClick={() => handleCommentSelect(comment.id)}
                      onKeyDown={(event) =>
                        handleCommentKeyDown(event, comment.id)
                      }
                    >
                      <div className={styles.commentMeta}>
                        <span className={styles.commentDisplayName}>
                          {comment.displayName}
                        </span>
                        {comment.isVerified ? (
                          <i
                            className={`fa-solid fa-circle-check ${styles.commentVerifiedIcon}`}
                            aria-label="Cuenta verificada"
                          ></i>
                        ) : null}
                        <span className={styles.commentHandle}>
                          {comment.handle}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className={styles.commentTime}>{comment.time}</span>
                      </div>
                      <p className={styles.commentText}>{comment.text}</p>
                    </div>
                    {renderCommentActions(comment, reaction, isThreadActive)}
                  </div>
                </li>
              );
            })}
          </ul>
        ) : (
          <p className={styles.commentEmpty}>Sé el primero en comentar</p>
        )}
      </div>
    </>
  );

  if (!selectedComment) {
    return (
      <section
        className={`${styles.commentsSection} tw-flex tw-flex-col tw-gap-6`}
        aria-label="Comentarios de la noticia"
      >
        <header className={styles.commentsHeader}>
          <h3 className={styles.commentsTitle}>Comentarios</h3>
          <span className={styles.commentsCount}>
            {comments.length === 1
              ? "1 comentario"
              : `${comments.length} comentarios`}
          </span>
        </header>

        {renderCommentList()}
      </section>
    );
  }

  const reaction =
    commentReactions[selectedComment.id] ?? {
      likes: selectedComment.likes ?? 0,
      dislikes: selectedComment.dislikes ?? 0,
      liked: false,
      disliked: false,
    };
  const authoredReplies = userSubcomments[selectedComment.id] ?? [];
  const combinedReplies = buildReplyCollection(
    selectedComment,
    authoredReplies
  );
  const subcommentDraft = subcommentDrafts[selectedComment.id] ?? "";

  return (
    <section
      className={`${styles.commentsSection} ${styles.commentThreadSection}`}
      aria-label="Subcomentarios del comentario seleccionado"
    >
      <header className={styles.commentThreadHeader}>
        <button
          type="button"
          className={styles.commentThreadBackButton}
          onClick={handleThreadClose}
          aria-label="Volver a los comentarios"
        >
          <i className="fa-solid fa-arrow-left" aria-hidden="true"></i>
        </button>
        <div className={styles.commentThreadHeaderInfo}>
          <h3 className={styles.commentsTitle}>Subcomentarios</h3>
          <span className={styles.commentThreadCount}>
            {combinedReplies.length === 1
              ? "1 subcomentario"
              : `${combinedReplies.length} subcomentarios`}
          </span>
        </div>
      </header>

      {post ? (
        <article className={styles.commentThreadPost} aria-label="Publicación original">
          <span className={`${styles.commentAvatar} rounded-circle`} aria-hidden="true">
            {post.initials}
          </span>
          <div className={styles.commentThreadPostBody}>
            <div className={styles.commentThreadPostMeta}>
              <span className={styles.commentThreadPostDisplayName}>
                {post.displayName}
              </span>
              <span className={styles.commentThreadPostHandle}>{post.handle}</span>
              {post.time ? (
                <>
                  <span aria-hidden="true">·</span>
                  <span className={styles.commentThreadPostTime}>{post.time}</span>
                </>
              ) : null}
            </div>
            <p className={styles.commentThreadPostText}>{post.text}</p>
          </div>
        </article>
      ) : null}

      <article className={styles.commentThreadFocus} aria-label="Comentario seleccionado">
        <span className={`${styles.commentAvatar} rounded-circle`} aria-hidden="true">
          {selectedComment.initials}
        </span>
        <div className={`${styles.commentBody} ${styles.commentThreadFocusBody}`}>
          <div className={styles.commentMeta}>
            <span className={styles.commentDisplayName}>
              {selectedComment.displayName}
            </span>
            {selectedComment.isVerified ? (
              <i
                className={`fa-solid fa-circle-check ${styles.commentVerifiedIcon}`}
                aria-label="Cuenta verificada"
              ></i>
            ) : null}
            <span className={styles.commentHandle}>
              {selectedComment.handle}
            </span>
            <span aria-hidden="true">·</span>
            <span className={styles.commentTime}>{selectedComment.time}</span>
          </div>
          <p className={styles.commentText}>{selectedComment.text}</p>
          {renderCommentActions(selectedComment, reaction, true)}
        </div>
      </article>

      <form
        className={`${styles.commentComposer} ${styles.commentThreadComposer}`}
        onSubmit={(event) => handleSubcommentSubmit(event, selectedComment.id)}
      >
        <span className={`${styles.commentAvatar} rounded-circle`} aria-hidden="true">
          {CURRENT_USER_INITIALS}
        </span>
        <div className={styles.commentField}>
          <textarea
            ref={threadComposerRef}
            className={styles.commentInput}
            placeholder={`Responder a ${selectedComment.displayName}`}
            value={subcommentDraft}
            onChange={(event) =>
              handleSubcommentChange(selectedComment.id, event.target.value)
            }
            aria-label={`Responder a ${selectedComment.displayName}`}
          ></textarea>
          <div className={styles.commentSubmitRow}>
            <button
              type="submit"
              className={styles.commentSubmit}
              disabled={!subcommentDraft.trim()}
            >
              Responder
            </button>
          </div>
        </div>
      </form>

      <div className={styles.commentThreadListWrapper}>
        {combinedReplies.length > 0 ? (
          <ul className={`${styles.commentList} ${styles.commentThreadList}`}>
            {combinedReplies.map((reply) => (
              <li key={reply.id} className={styles.commentItem}>
                <span
                  className={`${styles.commentAvatar} rounded-circle`}
                  aria-hidden="true"
                >
                  {reply.initials ?? CURRENT_USER_INITIALS}
                </span>
                <div className={styles.commentBody}>
                  <div className={styles.commentMeta}>
                    <span className={styles.commentDisplayName}>
                      {reply.displayName}
                    </span>
                    {reply.isVerified ? (
                      <i
                        className={`fa-solid fa-circle-check ${styles.commentVerifiedIcon}`}
                        aria-label="Cuenta verificada"
                      ></i>
                    ) : null}
                    <span className={styles.commentHandle}>
                      {reply.handle ?? CURRENT_USER_HANDLE}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className={styles.commentTime}>
                      {reply.relativeTime ?? reply.time}
                    </span>
                  </div>
                  <p className={styles.commentText}>{reply.text}</p>
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <p className={styles.commentThreadEmpty}>
            Aún no hay subcomentarios. Sé el primero en participar.
          </p>
        )}
      </div>
    </section>
  );
}
