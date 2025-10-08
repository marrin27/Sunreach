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

function combineClassNames(...classes) {
  return classes.filter(Boolean).join(" ");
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

function CommentActionButton({
  isActive = false,
  onClick,
  onKeyDown,
  icon,
  activeIcon,
  label,
  title,
  count,
  showCount = true,
  className = "",
}) {
  return (
    <button
      type="button"
      className={combineClassNames(
        styles.commentActionButton,
        className,
        isActive ? styles.commentActionButtonActive : ""
      )}
      aria-label={label}
      aria-pressed={isActive}
      title={title ?? (!showCount ? label : undefined)}
      onClick={onClick}
      onKeyDown={onKeyDown}
    >
      <i
        className={`${isActive ? activeIcon : icon} ${styles.commentActionIcon}`}
        aria-hidden="true"
      ></i>
      {showCount && typeof count === "number" ? (
        <span>{formatNumber(count)}</span>
      ) : null}
    </button>
  );
}

function ReactionButtons({ reaction, onLike, onDislike }) {
  return (
    <>
      <CommentActionButton
        isActive={reaction.liked}
        icon="fa-regular fa-thumbs-up"
        activeIcon="fa-solid fa-thumbs-up"
        label={`Me gusta (${formatNumber(reaction.likes)})`}
        count={reaction.likes}
        onClick={onLike}
      />
      <CommentActionButton
        isActive={reaction.disliked}
        icon="fa-regular fa-thumbs-down"
        activeIcon="fa-solid fa-thumbs-down"
        label={`No me gusta (${formatNumber(reaction.dislikes)})`}
        count={reaction.dislikes}
        onClick={onDislike}
      />
    </>
  );
}

function CommentComposerForm({
  formRef,
  className,
  textareaRef,
  value,
  placeholder,
  ariaLabel,
  onChange,
  onSubmit,
  onCancel,
  submitLabel,
  isSubmitDisabled,
}) {
  return (
    <form
      ref={formRef}
      className={combineClassNames(styles.commentComposer, className)}
      onSubmit={onSubmit}
    >
      <span className={`${styles.commentAvatar} rounded-circle`} aria-hidden="true">
        {CURRENT_USER_INITIALS}
      </span>
      <div className={styles.commentField}>
        <textarea
          ref={(node) => assignRef(node, textareaRef)}
          className={styles.commentInput}
          placeholder={placeholder}
          value={value}
          onChange={onChange}
          aria-label={ariaLabel ?? placeholder}
        ></textarea>
        <div className={styles.commentSubmitRow}>
          <button
            type="button"
            className={styles.commentCancel}
            onClick={onCancel}
          >
            Cancelar
          </button>
          <button
            type="submit"
            className={styles.commentSubmit}
            disabled={isSubmitDisabled}
          >
            {submitLabel}
          </button>
        </div>
      </div>
    </form>
  );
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
  const [replyReactions, setReplyReactions] = useState({});
  const [userSubcomments, setUserSubcomments] = useState({});
  const [subcommentDrafts, setSubcommentDrafts] = useState({});
  const [selectedCommentId, setSelectedCommentId] = useState(null);
  const [activeReplyTarget, setActiveReplyTarget] = useState(null);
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
    setReplyReactions((previous) => {
      const next = {};

      comments.forEach((comment) => {
        (comment.replies ?? []).forEach((reply) => {
          const key = `${comment.id}:${reply.id}`;
          const existing = previous[key];
          next[key] = existing
            ? existing
            : {
                likes: reply.likes ?? 0,
                dislikes: reply.dislikes ?? 0,
                liked: false,
                disliked: false,
              };
        });
      });

      return next;
    });
  }, [comments]);

  useEffect(() => {
    setReplyReactions((previous) => {
      const next = { ...previous };

      Object.entries(userSubcomments).forEach(([commentId, replies]) => {
        replies.forEach((reply) => {
          const key = `${commentId}:${reply.id}`;
          if (!next[key]) {
            next[key] = {
              likes: reply.likes ?? 0,
              dislikes: reply.dislikes ?? 0,
              liked: false,
              disliked: false,
            };
          }
        });
      });

      return next;
    });
  }, [userSubcomments]);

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
  }, [selectedCommentId, activeReplyTarget]);

  const formatMention = (handle, displayName) => {
    const normalizedHandle = handle?.trim();
    if (normalizedHandle) {
      return normalizedHandle.startsWith("@")
        ? normalizedHandle
        : `@${normalizedHandle}`;
    }

    const normalizedName = displayName?.trim();
    if (!normalizedName) {
      return "";
    }

    return `@${normalizedName}`;
  };

  const ensureDraftHasMention = (draft = "", mention = "") => {
    if (!mention) {
      return draft;
    }

    const trimmedDraft = draft.trimStart();
    if (
      trimmedDraft.startsWith(mention) ||
      trimmedDraft.startsWith(`${mention} `)
    ) {
      return draft;
    }

    const existingContent = draft.trim() ? ` ${draft.trim()}` : " ";
    return `${mention}${existingContent}`;
  };

  const removeLeadingMention = (draft = "", mention = "") => {
    if (!mention) {
      return draft;
    }

    const trimmedStart = draft.trimStart();

    if (!trimmedStart) {
      return "";
    }

    if (trimmedStart === mention) {
      return "";
    }

    if (trimmedStart.startsWith(`${mention} `)) {
      return trimmedStart.slice(mention.length).trimStart();
    }

    return draft;
  };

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

  const handleComposerCancel = () => {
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

  const handleReplyReaction = (commentId, replyId, type) => {
    const key = `${commentId}:${replyId}`;

    setReplyReactions((previous) => {
      const current = previous[key];
      if (!current) {
        return previous;
      }

      const next = { ...previous };

      if (type === "likes") {
        const nextLiked = !current.liked;
        const nextDisliked = nextLiked && current.disliked ? false : current.disliked;

        next[key] = {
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

        next[key] = {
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
    const comment = comments.find((entry) => entry.id === commentId) ?? null;

    setSelectedCommentId(commentId);
    setActiveReplyTarget(
      comment
        ? {
            commentId,
            replyId: null,
            displayName: comment.displayName,
            handle: comment.handle,
          }
        : null
    );
    setSubcommentDrafts((previous) => {
      const existingDraft = previous[commentId] ?? "";

      if (
        !comment ||
        !activeReplyTarget ||
        activeReplyTarget.commentId !== commentId ||
        !activeReplyTarget.replyId
      ) {
        return {
          ...previous,
          [commentId]: existingDraft,
        };
      }

      const mentionToRemove = formatMention(
        activeReplyTarget.handle,
        activeReplyTarget.displayName
      );

      return {
        ...previous,
        [commentId]: removeLeadingMention(existingDraft, mentionToRemove),
      };
    });
  };

  const handleCommentKeyDown = (event, commentId) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      handleCommentSelect(commentId);
    }
  };

  const handleThreadClose = () => {
    setSelectedCommentId(null);
    setActiveReplyTarget(null);
  };

  const handleSubcommentChange = (commentId, nextValue) => {
    setSubcommentDrafts((previous) => ({
      ...previous,
      [commentId]: nextValue,
    }));
  };

  const handleReplyTargetSelect = (commentId, reply) => {
    const mention = formatMention(reply.handle, reply.displayName);

    setActiveReplyTarget({
      commentId,
      replyId: reply.id,
      displayName: reply.displayName,
      handle: reply.handle,
    });

    setSubcommentDrafts((previous) => {
      const currentDraft = previous[commentId] ?? "";

      if (!currentDraft.trim()) {
        return {
          ...previous,
          [commentId]: mention ? `${mention} ` : "",
        };
      }

      if (mention && !currentDraft.trimStart().startsWith(mention)) {
        return {
          ...previous,
          [commentId]: `${mention} ${currentDraft.trim()}`,
        };
      }

      return previous;
    });
  };

  const handleSubcommentSubmit = (event, commentId) => {
    event.preventDefault();

    const draft = (subcommentDrafts[commentId] ?? "").trim();
    if (!draft) {
      return;
    }

    const replyTarget =
      activeReplyTarget && activeReplyTarget.commentId === commentId
        ? activeReplyTarget
        : null;
    const mention =
      replyTarget?.replyId
        ? formatMention(replyTarget.handle, replyTarget.displayName)
        : null;
    const textWithMention = mention ? ensureDraftHasMention(draft, mention) : draft;

    const newReply = {
      id: `${commentId}-reply-${Date.now()}`,
      displayName: CURRENT_USER_DISPLAY_NAME,
      handle: CURRENT_USER_HANDLE,
      initials: CURRENT_USER_INITIALS,
      text: textWithMention,
      postedAt: new Date().toISOString(),
      inReplyTo: replyTarget?.replyId ?? null,
    };

    setUserSubcomments((previous) => ({
      ...previous,
      [commentId]: [...(previous[commentId] ?? []), newReply],
    }));

    setSubcommentDrafts((previous) => ({
      ...previous,
      [commentId]: "",
    }));

    if (replyTarget?.replyId) {
      setActiveReplyTarget((current) =>
        current && current.commentId === commentId
          ? {
              commentId,
              replyId: null,
              displayName: selectedComment?.displayName ?? "",
              handle: selectedComment?.handle ?? "",
            }
          : current
      );
    }
  };

  const handleSubcommentCancel = (commentId, shouldResetTarget = false) => {
    setSubcommentDrafts((previous) => ({
      ...previous,
      [commentId]: "",
    }));

    if (
      shouldResetTarget &&
      selectedComment &&
      selectedComment.id === commentId
    ) {
      setActiveReplyTarget({
        commentId,
        replyId: null,
        displayName: selectedComment.displayName,
        handle: selectedComment.handle,
      });
    }
  };

  const renderCommentActions = (comment, reaction, isThreadActive) => {
    const authoredReplies = userSubcomments[comment.id] ?? [];
    const totalReplies = (comment.replies?.length ?? 0) + authoredReplies.length;

    return (
      <div className={styles.commentActions}>
        <CommentActionButton
          isActive={isThreadActive}
          icon="fa-regular fa-comment-dots"
          activeIcon="fa-solid fa-comment-dots"
          label={`Respuestas (${formatNumber(totalReplies)})`}
          title={`Respuestas (${formatNumber(totalReplies)})`}
          count={totalReplies}
          onClick={(event) => {
            event.stopPropagation();
            handleCommentSelect(comment.id);
          }}
          onKeyDown={(event) => event.stopPropagation()}
        />
        <ReactionButtons
          reaction={reaction}
          onLike={(event) => {
            event.stopPropagation();
            handleReaction(comment.id, "likes");
          }}
          onDislike={(event) => {
            event.stopPropagation();
            handleReaction(comment.id, "dislikes");
          }}
        />
      </div>
    );
  };

  const renderReplyActions = (commentId, reply, reaction) => {
    const isActive =
      activeReplyTarget?.commentId === commentId &&
      activeReplyTarget?.replyId === reply.id;

    return (
      <div className={styles.commentActions}>
        <CommentActionButton
          isActive={isActive}
          className={styles.commentActionButtonIconOnly}
          icon="fa-regular fa-comment-dots"
          activeIcon="fa-solid fa-comment-dots"
          label={`Responder a ${reply.displayName}`}
          title={`Responder a ${reply.displayName}`}
          showCount={false}
          onClick={() => {
            if (isActive) {
              handleCommentSelect(commentId);
            } else {
              handleReplyTargetSelect(commentId, reply);
            }
          }}
        />
        <ReactionButtons
          reaction={reaction}
          onLike={() => handleReplyReaction(commentId, reply.id, "likes")}
          onDislike={() => handleReplyReaction(commentId, reply.id, "dislikes")}
        />
      </div>
    );
  };

  const renderReplyActions = (commentId, reply, reaction) => {
    const isActive =
      activeReplyTarget?.commentId === commentId &&
      activeReplyTarget?.replyId === reply.id;

    return (
      <div className={styles.commentActions}>
        <button
          type="button"
          className={`${styles.commentActionButton} ${
            styles.commentActionButtonIconOnly
          } ${isActive ? styles.commentActionButtonActive : ""}`}
          aria-label={`Responder a ${reply.displayName}`}
          aria-pressed={isActive}
          title={`Responder a ${reply.displayName}`}
          onClick={() => {
            if (isActive) {
              handleCommentSelect(commentId);
            } else {
              handleReplyTargetSelect(commentId, reply);
            }
          }}
        >
          <i
            className={`${
              isActive
                ? "fa-solid fa-comment-dots"
                : "fa-regular fa-comment-dots"
            } ${styles.commentActionIcon}`}
            aria-hidden="true"
          ></i>
        </button>
        <button
          type="button"
          className={`${styles.commentActionButton} ${
            reaction.liked ? styles.commentActionButtonActive : ""
          }`}
          aria-label={`Me gusta (${formatNumber(reaction.likes)})`}
          aria-pressed={reaction.liked}
          onClick={() => handleReplyReaction(commentId, reply.id, "likes")}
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
          onClick={() => handleReplyReaction(commentId, reply.id, "dislikes")}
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
      <CommentComposerForm
        formRef={composerContainerRef}
        className="flex items-start gap-3"
        textareaRef={composerRef}
        value={commentValue}
        placeholder="Escribe un comentario público..."
        ariaLabel="Escribe un comentario público"
        onChange={handleChange}
        onSubmit={handleComposerSubmit}
        onCancel={handleComposerCancel}
        submitLabel="Comentar"
        isSubmitDisabled={!commentValue.trim()}
      />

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
        className={`${styles.commentsSection} ${styles.commentListSection} tw-flex tw-flex-col tw-gap-6`}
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
  const replyTarget =
    activeReplyTarget && activeReplyTarget.commentId === selectedComment.id
      ? activeReplyTarget
      : null;
  const commentComposerTarget = replyTarget ?? {
    commentId: selectedComment.id,
    replyId: null,
    displayName: selectedComment.displayName,
    handle: selectedComment.handle,
  };

  const renderThreadComposer = (target) => {
    if (!target || target.commentId !== selectedComment.id) {
      return null;
    }

    const placeholder = target.replyId
      ? `Responder a ${target.displayName}`
      : `Responder a ${selectedComment.displayName}`;

    return (
      <CommentComposerForm
        className={styles.commentThreadComposer}
        textareaRef={threadComposerRef}
        value={subcommentDraft}
        placeholder={placeholder}
        onChange={(event) =>
          handleSubcommentChange(selectedComment.id, event.target.value)
        }
        onSubmit={(event) => handleSubcommentSubmit(event, selectedComment.id)}
        onCancel={() =>
          handleSubcommentCancel(selectedComment.id, Boolean(target.replyId))
        }
        submitLabel="Responder"
        isSubmitDisabled={!subcommentDraft.trim()}
      />
    );
  };

  return (
    <section
      className={`${styles.commentsSection} ${styles.commentThreadSection}`}
      aria-label="Respuestas del comentario seleccionado"
    >
      <header className={styles.commentThreadHeader}>
        <button
          type="button"
          className={styles.commentThreadBackButton}
          onClick={handleThreadClose}
          aria-label="Volver a los comentarios"
          title="Volver a los comentarios"
        >
          <i className="fa-solid fa-arrow-left" aria-hidden="true"></i>
        </button>
        <h3 className={`${styles.commentsTitle} ${styles.commentThreadTitle}`}>
          Respuestas
        </h3>
      </header>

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
          {commentComposerTarget && !commentComposerTarget.replyId ? (
            <div className={styles.commentThreadComposerContainer}>
              {renderThreadComposer(commentComposerTarget)}
            </div>
          ) : null}
        </div>
      </article>

      <div className={styles.commentThreadListWrapper}>
        {combinedReplies.length > 0 ? (
          <ul className={`${styles.commentList} ${styles.commentThreadList}`}>
            {combinedReplies.map((reply) => {
              const key = `${selectedComment.id}:${reply.id}`;
              const replyReaction =
                replyReactions[key] ?? {
                  likes: reply.likes ?? 0,
                  dislikes: reply.dislikes ?? 0,
                  liked: false,
                  disliked: false,
                };

              return (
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
                    {renderReplyActions(selectedComment.id, reply, replyReaction)}
                    {replyTarget?.replyId === reply.id ? (
                      <div className={styles.commentReplyComposerContainer}>
                        {renderThreadComposer(replyTarget)}
                      </div>
                    ) : null}
                  </div>
                </li>
              );
            })}
          </ul>
        ) : (
          <p className={styles.commentThreadEmpty}>
            Aún no hay respuestas. Sé el primero en participar.
          </p>
        )}
      </div>
    </section>
  );
}
