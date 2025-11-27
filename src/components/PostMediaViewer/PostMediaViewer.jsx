import { useEffect, useMemo, useRef } from "react";
import PostActions from "../Post/PostActions";
import PostComments from "../Post/PostComments";
import styles from "./PostMediaViewer.module.css";

function normalizeIndex(index, total) {
  if (!total) return 0;
  const normalized = index % total;
  return normalized < 0 ? normalized + total : normalized;
}

export function PostMediaViewer({
  post,
  mediaItems = [],
  activeIndex = 0,
  showComments = true,
  onToggleComments,
  onClose,
  onNext,
  onPrevious,
  onReply,
  commentComposerProps = {},
}) {
  const validMedia = Array.isArray(mediaItems) ? mediaItems : [];
  const totalMedia = validMedia.length;
  const currentIndex = useMemo(
    () => normalizeIndex(activeIndex, totalMedia),
    [activeIndex, totalMedia]
  );
  const currentItem = totalMedia ? validMedia[currentIndex] : null;
  const overlayRef = useRef(null);

  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    overlayRef.current?.focus();

    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, []);

  const renderMedia = () => {
    if (!currentItem) {
      return (
        <div className={styles.mediaEmpty}>
          <p>No hay contenido gráfico disponible.</p>
        </div>
      );
    }

    return (
      <div className={styles.mediaFrame}>
        {totalMedia > 1 ? (
          <div className={styles.mediaCounter} aria-live="polite">
            {currentIndex + 1} / {totalMedia}
          </div>
        ) : null}
        <img
          src={currentItem.url}
          alt={currentItem.alt || "Imagen de la publicación"}
          className={styles.mediaImage}
        />
      </div>
    );
  };

  const handleKeyDown = (event) => {
    if (event.key === "Escape") {
      onClose?.();
    }
    if (event.key === "ArrowLeft") {
      onPrevious?.();
    }
    if (event.key === "ArrowRight") {
      onNext?.();
    }
  };

  const bodyClassName = [styles.body, showComments ? "" : styles.bodySingleColumn]
    .filter(Boolean)
    .join(" ");

  return (
    <div
      className={styles.overlay}
      role="dialog"
      aria-modal="true"
      aria-label="Visor de imagen de la publicación"
      onKeyDown={handleKeyDown}
      tabIndex={-1}
      ref={overlayRef}
    >
      <button
        type="button"
        className={styles.closeButton}
        onClick={onClose}
        aria-label="Cerrar visor"
      >
        <i className="fa-solid fa-xmark" aria-hidden="true"></i>
      </button>

      <button
        type="button"
        className={`${styles.controlButton} ${showComments ? styles.controlButtonWithComments : ""}`}
        onClick={onToggleComments}
      >
        <i
  className={`fa-solid ${showComments ? "fa-chevron-right" : "fa-chevron-left"}`}
        ></i>
        <span>{showComments ? "Ocultar comentarios" : "Mostrar comentarios"}</span>
      </button>

      <div className={bodyClassName}>
        <div className={styles.mediaColumn}>
          {totalMedia > 1 ? (
            <button
              type="button"
              className={`${styles.navButton} ${styles.navButtonPrev}`.trim()}
              onClick={onPrevious}
              aria-label="Imagen anterior"
            >
              <i className="fa-solid fa-arrow-left" aria-hidden="true"></i>
            </button>
          ) : null}

          {renderMedia()}

          {totalMedia > 1 ? (
            <button
              type="button"
              className={`${styles.navButton} ${styles.navButtonNext}`.trim()}
              onClick={onNext}
              aria-label="Imagen siguiente"
            >
              <i className="fa-solid fa-arrow-right" aria-hidden="true"></i>
            </button>
          ) : null}

          <div className={styles.actionsBar}>
            <PostActions
              post={post}
              stats={post.stats}
              onReply={onReply}
              showSave={false}
            />
          </div>
        </div>

        {showComments ? (
          <aside className={styles.commentsColumn} aria-label="Comentarios de la publicación">
            <PostComments
              post={post}
              comments={commentComposerProps.comments ?? post.comments ?? []}
              composerRef={commentComposerProps.composerRef}
              onVisibilityChange={commentComposerProps.onVisibilityChange}
              value={commentComposerProps.value}
              onValueChange={commentComposerProps.onValueChange}
              onSubmit={commentComposerProps.onSubmit}
              isSubmitting={commentComposerProps.isSubmitting}
              onOpenProfile={commentComposerProps.onOpenProfile}
              initialCommentId={commentComposerProps.initialCommentId}
            />
          </aside>
        ) : null}
      </div>
    </div>
  );
}

export default PostMediaViewer;
