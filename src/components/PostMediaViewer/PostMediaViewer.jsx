import { useEffect, useMemo, useRef } from "react";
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
  onToggleComments,
  onClose,
  onNext,
  onPrevious,
  onReply,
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
      );
    }

    return (
      <div className={styles.mediaFrame}>
        {mediaCounter}
        <img
          src={currentItem.url}
          alt={currentItem.alt || "Contenido visual de la publicación"}
          className={styles.mediaImage}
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
                conversationMode={commentComposerProps.conversationMode}
                onConversationModeToggle={commentComposerProps.onConversationModeToggle}
                commentOrder={commentComposerProps.commentOrder}
                onCommentOrderChange={commentComposerProps.onCommentOrderChange}
                commentOrderTabs={commentComposerProps.commentOrderTabs}
                selectedCommentId={commentComposerProps.selectedCommentId}
                selectedComment={commentComposerProps.selectedComment}
                selectedReplies={commentComposerProps.selectedReplies}
                onSelectComment={commentComposerProps.onSelectComment}
                activeReplyTarget={commentComposerProps.activeReplyTarget}
                onReplyTargetSelect={commentComposerProps.onReplyTargetSelect}
                composerPlaceholder={commentComposerProps.composerPlaceholder}
                composerAriaLabel={commentComposerProps.composerAriaLabel}
                composerSubmitLabel={commentComposerProps.composerSubmitLabel}
                isComposerSubmitDisabled={commentComposerProps.isComposerSubmitDisabled}
                discussionIntent={commentComposerProps.discussionIntent}
                discussionIntentOptions={commentComposerProps.discussionIntentOptions}
                onDiscussionIntentChange={commentComposerProps.onDiscussionIntentChange}
                discussionAttachments={commentComposerProps.discussionAttachments}
                onDiscussionFilesSelected={commentComposerProps.onDiscussionFilesSelected}
                isAddingDiscussionLink={commentComposerProps.isAddingDiscussionLink}
                discussionLinkValue={commentComposerProps.discussionLinkValue}
                onDiscussionLinkToggle={commentComposerProps.onDiscussionLinkToggle}
                onDiscussionLinkValueChange={commentComposerProps.onDiscussionLinkValueChange}
                onDiscussionLinkAdd={commentComposerProps.onDiscussionLinkAdd}
                onDiscussionAttachmentRemove={commentComposerProps.onDiscussionAttachmentRemove}
                discussionError={commentComposerProps.discussionError}
                onDiscussionErrorChange={commentComposerProps.onDiscussionErrorChange}
                replyDrafts={commentComposerProps.replyDrafts}
                onReplyDraftChange={commentComposerProps.onReplyDraftChange}
                onReplySubmit={commentComposerProps.onReplySubmit}
                replyCollections={commentComposerProps.replyCollections}
                replyCounts={commentComposerProps.replyCounts}
                orderedComments={commentComposerProps.orderedComments}
                replySubmitDisabled={commentComposerProps.replySubmitDisabled}
                composerValue={commentComposerProps.composerValue}
                onComposerChange={commentComposerProps.onComposerChange}
                onSubmit={commentComposerProps.onSubmit}
                isSubmitting={commentComposerProps.isSubmitting}
                onOpenProfile={commentComposerProps.onOpenProfile}
                commentReactions={commentComposerProps.commentReactions}
                replyReactions={commentComposerProps.replyReactions}
                onCommentLike={commentComposerProps.onCommentLike}
                onCommentDislike={commentComposerProps.onCommentDislike}
                onReplyLike={commentComposerProps.onReplyLike}
                onReplyDislike={commentComposerProps.onReplyDislike}
                renderReactionButtons={commentComposerProps.renderReactionButtons}
              />
            </div>
          </aside>
        ) : null}
      </div>
    </div>
  );
}

export default PostMediaViewer;
