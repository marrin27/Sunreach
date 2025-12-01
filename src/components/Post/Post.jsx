import { useEffect, useMemo, useState } from "react";
import PostActions from "./PostActions";
import PostComments from "./PostComments";
import styles from "./Post.module.css";
import TagChip from "../TagChip";
import { formatAbsoluteTime } from "../../shared/utils/date";
import { PostMediaViewer } from "../PostMediaViewer";
import PostVideoPlayer from "./PostVideoPlayer";

// Genera un avatar determinista basado en el identificador del perfil cuando no
// existe una imagen asociada en los datos simulados.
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

export default function Post({
  post,
  onSelect,
  showComments = false,
  initialCommentId,
  onOpenReply,
  inlineComposerRef,
  onComposerVisibilityChange,
  inlineCommentValue,
  onInlineCommentChange,
  onInlineCommentSubmit,
  isInlineCommentSubmitting = false,
  onOpenProfile,
}) {
  const isInteractive = typeof onSelect === "function";
  const [isMediaViewerOpen, setIsMediaViewerOpen] = useState(false);
  const [activeMediaIndex, setActiveMediaIndex] = useState(0);
  const [showViewerComments, setShowViewerComments] = useState(false);
  const [mediaPlaybackState, setMediaPlaybackState] = useState({});
  // Normalizamos el contenido del avatar para que soporte imágenes reales y
  // conserve las iniciales como alternativa accesible.
  const authorInitials =
    post.initials ||
    (post.displayName || post.handle || "?")
      .split(" ")
      .filter(Boolean)
      .map((part) => part[0])
      .slice(0, 2)
      .join("")
      .toUpperCase();
  const authorAvatar =
    post.avatarUrl || post.avatar || buildAvatarPlaceholder(post.handle, authorInitials);

  const mediaItems = useMemo(() => {
    const items = [];

    if (post.media) {
      const mediaIsVideo = typeof post.media === "object" && post.media.type === "video";
      const mediaUrl = typeof post.media === "string" ? post.media : post.media.url;

      if (mediaUrl) {
        items.push({
          id: post.id ? `${post.id}-media-main` : "media-main",
          url: mediaUrl,
          alt: post.mediaAlt ?? post.media?.alt ?? "Contenido relacionado con la publicación",
          type: mediaIsVideo ? "video" : "image",
          poster: post.media?.poster ?? post.media?.previewUrl ?? post.media?.thumbnail,
        });
      }
    }

    if (Array.isArray(post.attachments?.media)) {
      post.attachments.media.forEach((item, index) => {
        const url =
          (typeof item === "string" && item) ||
          item?.url ||
          item?.previewUrl ||
          item?.src;

        if (!url) return;

        items.push({
          id: item?.id ?? `${post.id ?? "post"}-attachment-${index}`,
          url,
          alt: item?.alt ?? post.mediaAlt ?? "Contenido relacionado con la publicación",
          type: item?.type ?? "image",
          poster: item?.poster ?? item?.thumbnail ?? item?.previewUrl,
        });
      });
    }

    return items;
  }, [post.attachments?.media, post.id, post.media, post.mediaAlt]);

  const handleUpdateMediaState = (mediaId, state) => {
    if (!mediaId || !state) return;
    setMediaPlaybackState((previous) => ({
      ...previous,
      [mediaId]: {
        ...previous[mediaId],
        ...state,
      },
    }));
  };

  const handleOpenReply = () => {
    if (typeof onOpenReply === "function") {
      onOpenReply(post);
    }
  };

  const handleOpenProfile = (event, profile = post) => {
    event?.stopPropagation();
    if (typeof onOpenProfile === "function" && profile) {
      onOpenProfile(profile);
    }
  };

  const handleClick = () => {
    if (isInteractive) {
      onSelect(post);
    }
  };

  const handleMediaClick = (event, targetIndex = 0, playbackState = null) => {
    event?.stopPropagation();
    if (!mediaItems.length) return;

    const targetMedia = mediaItems[Math.min(Math.max(targetIndex, 0), mediaItems.length - 1)];
    if (targetMedia && playbackState) {
      handleUpdateMediaState(targetMedia.id, playbackState);
    }

    setShowViewerComments(false);
    setActiveMediaIndex(Math.min(Math.max(targetIndex, 0), mediaItems.length - 1));
    setIsMediaViewerOpen(true);
  };

  const handleCloseMediaViewer = () => {
    setIsMediaViewerOpen(false);
    setShowViewerComments(false);
  };

  const handleNavigateMedia = (direction) => {
    setActiveMediaIndex((current) => {
      if (!mediaItems.length) return current;
      const nextIndex = (current + direction + mediaItems.length) % mediaItems.length;
      return nextIndex;
    });
  };

  const handleToggleViewerComments = () => {
    setShowViewerComments((current) => !current);
  };

  useEffect(() => {
    if (!isMediaViewerOpen) return undefined;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [isMediaViewerOpen]);

  const handleKeyDown = (event) => {
    if (!isInteractive) return;

    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      onSelect(post);
    }
  };

  return (
    <article
      className={`${styles.postCard} ${
        isInteractive ? styles.postCardInteractive : ""
      }`}
      onClick={handleClick}
      onKeyDown={handleKeyDown}
      role={isInteractive ? "button" : undefined}
      tabIndex={isInteractive ? 0 : undefined}
    >
      <button
        type="button"
        className={`${styles.avatar} ${styles.avatarButton}`.trim()}
        onClick={(event) => handleOpenProfile(event, post)}
        aria-label={`Abrir perfil de ${post.displayName ?? "la cuenta"}`}
      >
        {authorAvatar ? (
          <img
            src={authorAvatar}
            alt={`Avatar de ${post.displayName ?? post.handle ?? "la cuenta"}`}
            className={styles.avatarImage}
            loading="lazy"
          />
        ) : (
          <span className={styles.avatarInitials} aria-hidden="true">
            {authorInitials}
          </span>
        )}
      </button>
      <div className={styles.postContent}>
        <header className={styles.postHeader}>
          <button
            type="button"
            className={styles.authorButton}
            onClick={(event) => handleOpenProfile(event, post)}
            aria-label={`Abrir perfil de ${post.displayName ?? post.handle ?? "la cuenta"}`}
          >
            <span className={styles.displayName}>{post.displayName}</span>
            <span className={styles.handle}>{post.handle}</span>
          </button>
          <span className={styles.time}>· {post.time}</span>
          {post.tone ? <TagChip label={post.tone} variant="static" /> : null}
        </header>
        <p className={styles.postText}>{post.text}</p>
        {mediaItems.length ? (
          <div className={styles.postMedia}>
            {mediaItems[0].type === "video" ? (
              <PostVideoPlayer
                source={mediaItems[0].url}
                poster={mediaItems[0].poster}
                alt={mediaItems[0].alt || "Video de la publicación"}
                autoPlayWhenVisible
                initialState={mediaPlaybackState[mediaItems[0].id]}
                onStateChange={(state) => handleUpdateMediaState(mediaItems[0].id, state)}
                onExpand={(event, state) => handleMediaClick(event, 0, state)}
              />
            ) : (
              <button
                type="button"
                className={styles.postMediaButton}
                onClick={(event) => handleMediaClick(event, activeMediaIndex)}
                aria-label="Abrir imagen ampliada"
              >
                <img
                  src={mediaItems[0].url}
                  alt={mediaItems[0].alt || "Contenido relacionado con la publicación"}
                  loading="lazy"
                />
              </button>
            )}
          </div>
        ) : null}
        {showComments && post.postedAt ? (
          <div className={styles.postTimestamp}>
            <time dateTime={post.postedAt}>{formatAbsoluteTime(post.postedAt)}</time>
          </div>
        ) : null}
        <PostActions post={post} stats={post.stats} onReply={handleOpenReply} />
        {showComments ? (
          <PostComments
            post={post}
            comments={post.comments}
            initialCommentId={initialCommentId}
            composerRef={inlineComposerRef}
            onVisibilityChange={onComposerVisibilityChange}
            value={inlineCommentValue}
            onValueChange={onInlineCommentChange}
            onSubmit={onInlineCommentSubmit}
            isSubmitting={isInlineCommentSubmitting}
            onOpenProfile={onOpenProfile}
          />
        ) : null}
      </div>
      {isMediaViewerOpen ? (
        <PostMediaViewer
          post={post}
          mediaItems={mediaItems}
          activeIndex={activeMediaIndex}
          showComments={showViewerComments}
          onToggleComments={handleToggleViewerComments}
          onClose={handleCloseMediaViewer}
          onNext={() => handleNavigateMedia(1)}
          onPrevious={() => handleNavigateMedia(-1)}
          mediaPlaybackState={mediaPlaybackState}
          onMediaStateChange={handleUpdateMediaState}
          onOpenProfile={handleOpenProfile}
          onReply={handleOpenReply}
          commentComposerProps={{
            comments: post.comments ?? [],
            composerRef: inlineComposerRef,
            onVisibilityChange: onComposerVisibilityChange,
            value: inlineCommentValue,
            onValueChange: onInlineCommentChange,
            onSubmit: onInlineCommentSubmit,
            isSubmitting: isInlineCommentSubmitting,
            onOpenProfile,
            initialCommentId,
          }}
        />
      ) : null}
    </article>
  );
}
