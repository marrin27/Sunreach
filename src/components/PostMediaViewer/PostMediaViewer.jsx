import { useEffect, useMemo, useRef, useState } from "react";
import PostActions from "../Post/PostActions/PostActions";
import PostComments from "../Post/PostComments/PostComments";
import { formatAbsoluteTime } from "../../shared/utils/date";
import PostVideoPlayer from "../Post/PostVideoPlayer";
import { getProfileByHandle } from "../../shared/data/profiles";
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
  onToggleComments,
  onClose,
  onNext,
  onPrevious,
  onOpenProfile,
  onReply,
  replyActive = false,
  commentComposerProps = {},
  mediaPlaybackState = {},
  onMediaPlaybackStateChange,
}) {
  const validMedia = Array.isArray(mediaItems) ? mediaItems : [];
  const totalMedia = validMedia.length;
  const currentIndex = useMemo(
    () => normalizeIndex(activeIndex, totalMedia),
    [activeIndex, totalMedia]
  );
  const currentItem = totalMedia ? validMedia[currentIndex] : null;
  const overlayRef = useRef(null);
  const videoElementRef = useRef(null);
  const commentsScrollRef = useRef(null);
  const [threadNotice, setThreadNotice] = useState(null);
  const threadVisibilityRootMargin = "-12px 0px 12px 0px";

  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    overlayRef.current?.focus();

    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, []);

  useEffect(() => {
    if (currentItem?.type !== "video") {
      videoElementRef.current = null;
    }
  }, [currentItem]);

  useEffect(() => {
    if (!commentComposerProps.selectedCommentId) {
      setThreadNotice(null);
      return;
    }

    if (
      threadNotice?.commentId &&
      threadNotice.commentId !== commentComposerProps.selectedCommentId
    ) {
      setThreadNotice(null);
    }
  }, [commentComposerProps.selectedCommentId, threadNotice?.commentId]);

  const getPlaybackState = (mediaId) =>
    (mediaId && mediaPlaybackState?.[mediaId]) || { time: 0, isPlaying: false };

  const currentPlaybackState = currentItem
    ? getPlaybackState(currentItem.id || currentItem.url)
    : { time: 0, isPlaying: false };

  const syncPlaybackState = (payload) => {
    if (!currentItem) return;
    const mediaId = currentItem.id || currentItem.url;
    if (!mediaId || typeof onMediaPlaybackStateChange !== "function") return;
    onMediaPlaybackStateChange(mediaId, {
      ...getPlaybackState(mediaId),
      ...payload,
    });
  };

  const renderMedia = () => {
    if (!currentItem) {
      return (
        <div className={styles.mediaEmpty}>
          <p>No hay contenido gráfico disponible.</p>
        </div>
      );
    }

    const mediaCounter =
      totalMedia > 1 ? (
        <div
          className={
            [
              styles.mediaCounter,
              styles.mediaCounterVisible,
              showComments ? styles.mediaCounterShifted : "",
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
      return (
        <div className={styles.mediaFrame}>
          {mediaCounter}
          <div className={styles.mediaContent}>
            <PostVideoPlayer
              key={currentItem.id || currentItem.url}
              source={currentItem.url}
              poster={currentItem.poster}
              alt={currentItem.alt || "Video de la publicación"}
              onExpand={handleClose}
              variant="viewer"
              initialTime={currentPlaybackState.time}
              shouldPlay={currentPlaybackState.isPlaying}
              onTimeSync={(time) => syncPlaybackState({ time })}
              onPlayStateChange={(isPlaying) => syncPlaybackState({ isPlaying })}
              onVideoElement={(videoElement) => {
                videoElementRef.current = videoElement;
              }}
            />
          </div>
        </div>
      );
    }

    return (
      <div className={styles.mediaFrame}>
        {mediaCounter}
        <div className={styles.mediaContent}>
          <img
            src={currentItem.url}
            alt={currentItem.alt || "Contenido visual de la publicación"}
            className={styles.mediaImage}
          />
        </div>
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

  const handleOpenProfile = (event, profile = post) => {
    event?.stopPropagation();
    onOpenProfile?.(profile);
  };

  const handleThreadNoticeClose = () => {
    commentComposerProps.onSelectComment?.(null);
    setThreadNotice(null);
  };

  const handleKeyDown = (event) => {
    event.stopPropagation();

    if (currentItem?.type === "video") {
      if (event.key === " ") {
        event.preventDefault();
        const video = videoElementRef.current;
        if (video) {
          if (video.paused) {
            if (video.ended) {
              video.currentTime = 0;
            }
            video.play();
          } else {
            video.pause();
          }
          syncPlaybackState({
            isPlaying: !video.paused,
            time: video.currentTime,
          });
        }
        return;
      }

      if (event.key?.toLowerCase() === "j") {
        event.preventDefault();
        const video = videoElementRef.current;
        if (video) {
          const duration = Number.isFinite(video.duration)
            ? video.duration
            : video.currentTime + 5;
          const nextTime = Math.max(0, video.currentTime - 5);
          video.currentTime = Math.min(nextTime, duration);
          syncPlaybackState({ time: video.currentTime });
        }
        return;
      }

      if (event.key?.toLowerCase() === "l") {
        event.preventDefault();
        const video = videoElementRef.current;
        if (video) {
          const duration = Number.isFinite(video.duration)
            ? video.duration
            : video.currentTime + 5;
          const nextTime = video.currentTime + 5;
          video.currentTime = Math.min(Math.max(0, nextTime), duration);
          syncPlaybackState({ time: video.currentTime });
        }
        return;
      }
    }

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
  const actionsBarClassName = [
    styles.actionsBar,
    showComments ? styles.actionsBarWithComments : styles.actionsBarNoComments,
  ]
    .filter(Boolean)
    .join(" ");

  const resolvedProfile = getProfileByHandle(post?.handle, post ?? {});
  const authorAvatar = resolvedProfile?.avatarUrl ?? post?.avatarUrl ?? post?.avatar;
  const authorInitials = (resolvedProfile?.initials || post?.initials || resolvedProfile?.displayName || post?.displayName || post?.handle || "?")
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
        className={
          [
            styles.closeButton,
            styles.overlayButtonWithBackground,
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
        className={
          [
            styles.controlButton,
            showComments ? styles.controlButtonWithComments : "",
            styles.overlayButtonWithBackground,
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
          <div className={styles.mediaStage}>
            <div className={styles.mediaViewport}>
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
            </div>

            <div className={actionsBarClassName}>
              <PostActions
                post={post}
                stats={post.stats}
                onReply={onReply}
                replyActive={replyActive}
                showSave={false}
              />
            </div>
          </div>

        </div>

        {showComments ? (
          <aside
            className={styles.commentsColumn}
            aria-label="Contenido y comentarios de la publicación"
          >
            <div className={styles.postContent}>
              <div className={styles.postHeader}>
                <button
                  type="button"
                  className={styles.postAvatarButton}
                  onClick={(event) => handleOpenProfile(event, post)}
                  aria-label={`Abrir perfil de ${resolvedProfile?.displayName ?? post.displayName ?? post.handle ?? "la cuenta"}`}
                >
                  {authorAvatar ? (
                    <img
                      src={authorAvatar}
                      alt={`Avatar de ${resolvedProfile?.displayName ?? post.displayName ?? post.handle ?? "la cuenta"}`}
                      className={styles.postAvatar}
                    />
                  ) : (
                    <div className={styles.postAvatarFallback} aria-hidden="true">
                      {authorInitials}
                    </div>
                  )}
                </button>

                <div className={styles.postIdentity}>
                  <span className={styles.postDisplayName}>
                    {resolvedProfile?.displayName ?? post?.displayName}
                  </span>
                  <span className={styles.postHandle}>
                    {resolvedProfile?.handle ?? post?.handle}
                  </span>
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

            <div className={styles.commentsWrapper} ref={commentsScrollRef}>
              {threadNotice ? (
                <div className={styles.threadNoticeBar}>
                  <button
                    type="button"
                    className={styles.threadNoticeButton}
                    onClick={handleThreadNoticeClose}
                    aria-label={`Cerrar hilo de respuestas de ${threadNotice.displayName}`}
                  >
                    <span>
                      Viendo respuestas de <strong>{threadNotice.displayName}</strong>. Pulsa aquí para cerrar el hilo.
                    </span>
                  </button>
                </div>
              ) : null}
              <PostComments
                comments={commentComposerProps.comments ?? post.comments ?? []}
                selectedCommentId={commentComposerProps.selectedCommentId}
                selectedComment={commentComposerProps.selectedComment}
                selectedReplies={commentComposerProps.selectedReplies}
                onSelectComment={commentComposerProps.onSelectComment}
                onReplySelect={commentComposerProps.onReplyTargetSelect}
                onOpenProfile={commentComposerProps.onOpenProfile}
                commentReactions={commentComposerProps.commentReactions}
                replyReactions={commentComposerProps.replyReactions}
                onCommentLike={commentComposerProps.onCommentLike}
                onCommentDislike={commentComposerProps.onCommentDislike}
                onReplyLike={commentComposerProps.onReplyLike}
                onReplyDislike={commentComposerProps.onReplyDislike}
                renderReactionButtons={commentComposerProps.renderReactionButtons}
                onThreadNoticeChange={setThreadNotice}
                visibilityRootRef={commentsScrollRef}
                visibilityRootMargin={threadVisibilityRootMargin}
              />
            </div>
          </aside>
        ) : null}
      </div>
    </div>
  );
}

export default PostMediaViewer;
