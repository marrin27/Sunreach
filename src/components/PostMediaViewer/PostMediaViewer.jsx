import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import PostActions from "../Post/PostActions";
import PostComments from "../Post/PostComments";
import { formatAbsoluteTime } from "../../shared/utils/date";
import PostVideoPlayer from "../Post/PostVideoPlayer";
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
  showComments = false,
  mediaPlaybackState = {},
  onToggleComments,
  onClose,
  onNext,
  onPrevious,
  onReply,
  onMediaStateChange,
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
  const mediaElementRef = useRef(null);
  const mediaResizeObserver = useRef(null);
  const closeButtonRef = useRef(null);
  const toggleCommentsRef = useRef(null);
  const [shouldShowOverlays, setShouldShowOverlays] = useState(false);

  const updateOverlayVisibility = useCallback((targetElement = mediaElementRef.current) => {
    if (!targetElement) {
      setShouldShowOverlays(false);
      return;
    }

    const mediaRect = targetElement.getBoundingClientRect();

    if (!mediaRect?.width || !mediaRect?.height) {
      setShouldShowOverlays(false);
      return;
    }

    const overlayingButtons = [closeButtonRef.current, toggleCommentsRef.current].filter(Boolean);
    const overlapsMedia = overlayingButtons.some((button) => {
      const buttonRect = button?.getBoundingClientRect();

      if (!buttonRect?.width || !buttonRect?.height) return false;

      return (
        buttonRect.left < mediaRect.right &&
        buttonRect.right > mediaRect.left &&
        buttonRect.top < mediaRect.bottom &&
        buttonRect.bottom > mediaRect.top
      );
    });

    setShouldShowOverlays(overlapsMedia);
  }, []);

  const observeMediaElement = useCallback(
    (element) => {
      mediaResizeObserver.current?.disconnect();
      mediaElementRef.current = element;

      if (!element) return;

      mediaResizeObserver.current = new ResizeObserver(() => updateOverlayVisibility(element));
      mediaResizeObserver.current.observe(element);
      updateOverlayVisibility(element);
    },
    [updateOverlayVisibility]
  );

  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    overlayRef.current?.focus();

    return () => {
      document.body.style.overflow = previousOverflow;
      mediaResizeObserver.current?.disconnect();
    };
  }, []);

  useEffect(() => {
    const handleResize = () => updateOverlayVisibility();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, [updateOverlayVisibility]);

  useEffect(() => {
    updateOverlayVisibility();
  }, [currentIndex, showComments, updateOverlayVisibility]);

  const renderMedia = () => {
    if (!currentItem) {
      return (
        <div className={styles.mediaEmpty}>
          <p>No hay contenido gráfico disponible.</p>
        </div>
      );
    }

    const currentMediaState = mediaPlaybackState?.[currentItem.id];
    const mediaCounter =
      totalMedia > 1 ? (
        <div
          className={
            [
              styles.mediaCounter,
              showComments ? styles.mediaCounterShifted : "",
              shouldShowOverlays ? styles.mediaCounterVisible : styles.mediaCounterMinimal,
            ]
              .filter(Boolean)
              .join(" ")
          }
          aria-live="polite"
        >
          {currentIndex + 1} / {totalMedia}
        </div>
      ) : null;

    if (currentItem.type === "video") {
      const shouldShowPoster = !currentMediaState?.currentTime && !currentMediaState?.isPlaying;

      return (
        <div className={styles.mediaFrame}>
          {mediaCounter}
          <PostVideoPlayer
            source={currentItem.url}
            poster={shouldShowPoster ? currentItem.poster : undefined}
            alt={currentItem.alt || "Video de la publicación"}
            autoPlay
            initialState={currentMediaState}
            onStateChange={(state) => onMediaStateChange?.(currentItem.id, state)}
            className={viewerVideoWrapperClassName}
            videoClassName={`${styles.viewerVideo} ${styles.mediaVideo}`.trim()}
            controlsClassName={controlBarClassName}
            onExpand={handleClose}
            showExpandButton
            variant="viewer"
            onMediaReady={observeMediaElement}
          />
        </div>
      );
    }

    return (
      <div className={styles.mediaFrame}>
        {mediaCounter}
        <img
          src={currentItem.url}
          alt={currentItem.alt || "Contenido visual de la publicación"}
          className={styles.mediaImage}
          ref={observeMediaElement}
          onLoad={({ currentTarget }) => updateOverlayVisibility(currentTarget)}
        />
      </div>
    );
  };

  const handleOverlayClick = (event) => {
    // Evitamos que cualquier interacción dentro del visor propague eventos hacia
    // el post original, lo que podría reabrir el panel de detalle al cerrar.
    event.stopPropagation();
  };

  const handleClose = (event) => {
    event.stopPropagation();
    onClose?.();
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
  const controlBarClassName = [
    styles.viewerControls,
    showComments ? styles.viewerControlsWithComments : styles.viewerControlsNoComments,
  ]
    .filter(Boolean)
    .join(" ");
  const viewerVideoWrapperClassName = [
    styles.viewerVideoContainer,
    styles.mediaVideoWrapper,
    showComments ? styles.viewerVideoWithComments : styles.viewerVideoNoComments,
  ]
    .filter(Boolean)
    .join(" ");
  const actionsBarClassName = [
    styles.actionsBar,
    showComments ? styles.actionsBarWithComments : styles.actionsBarNoComments,
  ]
    .filter(Boolean)
    .join(" ");

  const authorAvatar = post?.avatarUrl || post?.avatar;
  const authorInitials = (post?.initials || post?.displayName || post?.handle || "?")
    .slice(0, 2)
    .toUpperCase();

  return (
    <div
      className={styles.overlay}
      role="dialog"
      aria-modal="true"
      aria-label="Visor multimedia de la publicación"
      onKeyDown={handleKeyDown}
      onClick={handleOverlayClick}
      tabIndex={-1}
      ref={overlayRef}
    >
      <button
        type="button"
        ref={closeButtonRef}
        className={
          [
            styles.closeButton,
            shouldShowOverlays ? styles.overlayButtonWithBackground : styles.overlayButtonMinimal,
          ]
            .filter(Boolean)
            .join(" ")
        }
        onClick={handleClose}
        aria-label="Cerrar visor"
      >
        <i className="fa-solid fa-xmark" aria-hidden="true"></i>
      </button>

      <button
        type="button"
        ref={toggleCommentsRef}
        className={
          [
            styles.controlButton,
            showComments ? styles.controlButtonWithComments : "",
            shouldShowOverlays ? styles.overlayButtonWithBackground : styles.overlayButtonMinimal,
          ]
            .filter(Boolean)
            .join(" ")
        }
        onClick={onToggleComments}
        aria-label={showComments ? "Ocultar comentarios" : "Mostrar comentarios"}
        title={showComments ? "Ocultar comentarios" : "Mostrar"}
      >
        <i
          className={`fa-solid ${showComments ? "fa-chevron-right" : "fa-chevron-left"}`}
          aria-hidden="true"
        ></i>
      </button>

      <div className={bodyClassName}>
        <div className={styles.mediaColumn}>
          {totalMedia > 1 ? (
            <button
              type="button"
              className={`${styles.navButton} ${styles.navButtonPrev}`.trim()}
              onClick={onPrevious}
              aria-label="Contenido anterior"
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
              aria-label="Contenido siguiente"
            >
              <i className="fa-solid fa-arrow-right" aria-hidden="true"></i>
            </button>
          ) : null}

          <div className={actionsBarClassName}>
            <PostActions
              post={post}
              stats={post.stats}
              onReply={onReply}
              showSave={false}
            />
          </div>
        </div>

        {showComments ? (
          <aside
            className={styles.commentsColumn}
            aria-label="Contenido y comentarios de la publicación"
          >
            <div className={styles.postContent}>
              <div className={styles.postHeader}>
                {authorAvatar ? (
                  <img
                    src={authorAvatar}
                    alt={`Avatar de ${post.displayName ?? post.handle ?? "la cuenta"}`}
                    className={styles.postAvatar}
                  />
                ) : (
                  <div className={styles.postAvatarFallback} aria-hidden="true">
                    {authorInitials}
                  </div>
                )}

                <div className={styles.postIdentity}>
                  <span className={styles.postDisplayName}>{post?.displayName}</span>
                  <span className={styles.postHandle}>{post?.handle}</span>
                </div>
              </div>

              {post?.text ? (
                <p className={styles.postText}>{post.text}</p>
              ) : null}

              {/* Fecha/hora movida aquí, como en PostDetailPanel */}
              {post?.postedAt ? (
                <time dateTime={post.postedAt} className={styles.postTime}>
                  {formatAbsoluteTime(post.postedAt)}
                </time>
              ) : post?.time ? (
                <span className={styles.postTime}>{post.time}</span>
              ) : null}
            </div>

            <div className={styles.commentsWrapper}>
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
            </div>
          </aside>
        ) : null}
      </div>
    </div>
  );
}

export default PostMediaViewer;
