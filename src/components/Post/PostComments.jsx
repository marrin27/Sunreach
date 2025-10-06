import { useEffect, useMemo, useRef, useState } from "react";

import styles from "./Post.module.css";

const CURRENT_USER_INITIALS = "TU";

function formatCount(value = 0) {
  return new Intl.NumberFormat("es-ES").format(value);
}

function assignRef(node, forwardedRef) {
  if (!forwardedRef) return;
  if (typeof forwardedRef === "function") {
    forwardedRef(node);
  } else {
    forwardedRef.current = node;
  }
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
  const composerContainerRef = useRef(null);

  const commentValue = useMemo(
    () => (typeof value === "string" ? value : internalValue),
    [value, internalValue]
  );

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

  const handleChange = (event) => {
    const nextValue = event.target.value;

    if (typeof onValueChange === "function") {
      onValueChange(nextValue);
    } else {
      setInternalValue(nextValue);
    }
  };

  const handleSubmit = (event) => {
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

  return (
    <section className={`${styles.commentsSection} tw-flex tw-flex-col tw-gap-5`} aria-label="Comentarios de la noticia">
      <header className={styles.commentsHeader}>
        <h3 className={styles.commentsTitle}>Comentarios</h3>
        <span className={styles.commentsCount}>
          {comments.length === 1
            ? "1 comentario"
            : `${comments.length} comentarios`}
        </span>
      </header>

      <form
        ref={composerContainerRef}
        className={`${styles.commentComposer} flex items-start gap-3 rounded-3`}
        onSubmit={handleSubmit}
      >
        <span className={`${styles.commentAvatar} rounded-circle`} aria-hidden="true">
          {CURRENT_USER_INITIALS}
        </span>
        <div className={`${styles.commentField} flex-1 tw-flex-1`}>
          <textarea
            ref={(node) => assignRef(node, composerRef)}
            className={`${styles.commentInput} form-control tw-min-h-[64px] tw-resize-y`}
            placeholder="Escribe un comentario público..."
            value={commentValue}
            onChange={handleChange}
            aria-label="Escribe un comentario público"
          ></textarea>
        </div>
        <button
          type="submit"
          className={`${styles.commentSubmit} btn btn-primary tw-rounded-full`}
          disabled={!commentValue.trim()}
        >
          Comentar
        </button>
      </form>

      <div className={styles.commentListWrapper}>
        {comments.length > 0 ? (
          <ul className={`${styles.commentList} list-unstyled tw-flex tw-flex-col tw-gap-5`}>
            {comments.map((comment) => (
              <li key={comment.id} className={`${styles.commentItem} d-flex gap-3`}>
                <span className={`${styles.commentAvatar} rounded-circle`} aria-hidden="true">
                  {comment.initials}
                </span>
                <div className={`${styles.commentBody} tw-flex tw-flex-col tw-gap-2`}>
                  <div className={`${styles.commentMeta} d-flex gap-2 align-items-center`}>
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
                  <div className={`${styles.commentActions} d-flex flex-wrap gap-3`}>
                    <button
                      type="button"
                      className={`${styles.commentActionButton} btn btn-link p-0`}
                      aria-label={`Me gusta (${comment.likes ?? 0})`}
                    >
                      <i className="fa-regular fa-thumbs-up" aria-hidden="true"></i>
                      <span>{formatCount(comment.likes ?? 0)}</span>
                    </button>
                    <button
                      type="button"
                      className={`${styles.commentActionButton} btn btn-link p-0`}
                      aria-label={`No me gusta (${comment.dislikes ?? 0})`}
                    >
                      <i className="fa-regular fa-thumbs-down" aria-hidden="true"></i>
                      <span>{formatCount(comment.dislikes ?? 0)}</span>
                    </button>
                    <button type="button" className={`${styles.commentSecondaryAction} btn btn-link p-0`}>
                      Responder
                    </button>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <p className={styles.commentEmpty}>Sé el primero en comentar</p>
        )}
      </div>
    </section>
  );
}
