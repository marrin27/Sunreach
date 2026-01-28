import { useEffect, useMemo, useState } from "react";
import PostActions from "./PostActions/PostActions";
import PostComments from "./PostComments/PostComments";
import styles from "./Post.module.css";
import TagChip from "../TagChip";
import { formatAbsoluteTime } from "../../shared/utils/date";
import { getReputationState } from "../../shared/utils/reputation";
import {
  CURRENT_PROFILE_HANDLE,
  getProfileByHandle,
  normalizeProfileHandle,
} from "../../shared/data/profiles";
import { PostMediaViewer } from "../PostMediaViewer";
import PostVideoPlayer from "../PostVideoPlayer/PostVideoPlayer";
import ReplyModal from "../ReplyModal/ReplyModal";
import ConfirmationDialog from "../ConfirmationDialog";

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
  variant = "default",
  showMedia = true,
  showComments = false,
  showTimestamp = false,
  showActions = true,
  showDivider = true,
  showTimestampDivider = true,
  showTone = true,
  showRelativeTime = true,
  showPageCountTag = true,
  pageTagLabel = null,
  showReputation = true,
  className = "",
  onOpenReply,
  onOpenProfile,
  selectedCommentId,
  selectedComment,
  selectedReplies,
  onSelectComment,
  orderedComments,
  commentReactions,
  replyReactions,
  onCommentLike,
  onCommentDislike,
  onReplyLike,
  onReplyDislike,
  renderReactionButtons,
  onReplyTargetSelect,
  postActionsProps,
  onOpenDiscussion,
  onEditPost,
  onMediaSelect,
  mediaViewerProps,
  allowDiscussion = true,
}) {
  const hasPost = Boolean(post);
  const safePost = post ?? {};
  const isCompact = variant === "compact";
  const resolvedProfile = getProfileByHandle(safePost.handle, safePost);
  const resolvedDisplayName = resolvedProfile?.displayName ?? safePost.displayName;
  const resolvedHandle = resolvedProfile?.handle ?? safePost.handle;
  const resolvedAvatarUrl = resolvedProfile?.avatarUrl ?? safePost.avatarUrl ?? safePost.avatar;
  const resolvedInitials = resolvedProfile?.initials ?? safePost.initials;
  const pageCount = Array.isArray(safePost.pages) ? safePost.pages.length : 0;
  const totalPages = pageCount > 0 ? pageCount + 1 : 0;
  const normalizedPostHandle = normalizeProfileHandle(
    resolvedHandle,
    safePost.id
  );
  const normalizedCurrentHandle = normalizeProfileHandle(CURRENT_PROFILE_HANDLE);
  const isCurrentUserPost =
    normalizedPostHandle && normalizedPostHandle === normalizedCurrentHandle;

  const isInteractive = typeof onSelect === "function";
  const [isMediaViewerOpen, setIsMediaViewerOpen] = useState(false);
  const [activeMediaIndex, setActiveMediaIndex] = useState(0);
  const [showViewerComments, setShowViewerComments] = useState(false);
  const [mediaPlaybackState, setMediaPlaybackState] = useState({});
  const [isReplyModalOpen, setIsReplyModalOpen] = useState(false);
  const [hasReplied, setHasReplied] = useState(false);
  const [isReputationDialogOpen, setIsReputationDialogOpen] = useState(false);
  // Normalizamos el contenido del avatar para que soporte imágenes reales y
  // conserve las iniciales como alternativa accesible.
  const authorInitials =
    resolvedInitials ||
    (resolvedDisplayName || resolvedHandle || "?")
      .split(" ")
      .filter(Boolean)
      .map((part) => part[0])
      .slice(0, 2)
      .join("")
      .toUpperCase();
  const authorAvatar =
    resolvedAvatarUrl || buildAvatarPlaceholder(resolvedHandle, authorInitials);

  const mediaItems = useMemo(() => {
    const items = [];

    if (safePost.media) {
      const mediaIsVideo =
        typeof safePost.media === "object" && safePost.media.type === "video";
      const mediaUrl = typeof safePost.media === "string" ? safePost.media : safePost.media.url;

      if (mediaUrl) {
        items.push({
          id: safePost.id ? `${safePost.id}-media-main` : "media-main",
          url: mediaUrl,
          alt:
            safePost.mediaAlt ??
            safePost.media?.alt ??
            "Contenido relacionado con la publicación",
          type: mediaIsVideo ? "video" : "image",
          poster:
            safePost.media?.poster ??
            safePost.media?.previewUrl ??
            safePost.media?.thumbnail,
          aspectRatio: safePost.media?.aspectRatio ?? null,
          objectFit: safePost.media?.objectFit ?? null,
          origin: "post",
          pageId: null,
          pageIndex: null,
          localIndex: items.length,
        });
      }
    }

    if (Array.isArray(safePost.attachments?.media)) {
      safePost.attachments.media.forEach((item, index) => {
        const url =
          (typeof item === "string" && item) ||
          item?.url ||
          item?.previewUrl ||
          item?.src;

        if (!url) return;

        items.push({
          id: item?.id ?? `${safePost.id ?? "post"}-attachment-${index}`,
          url,
          alt: item?.alt ?? safePost.mediaAlt ?? "Contenido relacionado con la publicación",
          type: item?.type ?? "image",
          poster: item?.poster ?? item?.thumbnail ?? item?.previewUrl,
          aspectRatio: item?.aspectRatio ?? null,
          objectFit: item?.objectFit ?? null,
          origin: "post",
          pageId: null,
          pageIndex: null,
          localIndex: items.length,
        });
      });
    }

    return items;
  }, [safePost.attachments?.media, safePost.id, safePost.media, safePost.mediaAlt]);

  const sharedMediaItems = useMemo(() => {
    const combined = [...mediaItems];

    if (Array.isArray(safePost.pages)) {
      safePost.pages.forEach((page, pageIndex) => {
        let localIndex = 0;
        const pageId = page?.id ?? `page-${pageIndex}`;

        if (page?.media) {
          const mediaIsVideo =
            typeof page.media === "object" && page.media.type === "video";
          const mediaUrl = typeof page.media === "string" ? page.media : page.media.url;

          if (mediaUrl) {
            combined.push({
              id: page.id ? `${page.id}-media-main` : `${pageId}-media-main`,
              url: mediaUrl,
              alt:
                page.mediaAlt ??
                page.media?.alt ??
                "Contenido relacionado con la publicación",
              type: mediaIsVideo ? "video" : "image",
              poster:
                page.media?.poster ??
                page.media?.previewUrl ??
                page.media?.thumbnail,
              aspectRatio: page.media?.aspectRatio ?? null,
              objectFit: page.media?.objectFit ?? null,
              origin: "page",
              pageId,
              pageIndex,
              localIndex,
            });
            localIndex += 1;
          }
        }

        if (Array.isArray(page?.attachments?.media)) {
          page.attachments.media.forEach((item) => {
            const url =
              (typeof item === "string" && item) ||
              item?.url ||
              item?.previewUrl ||
              item?.src;

            if (!url) return;

            combined.push({
              id: item?.id ?? `${pageId}-attachment-${localIndex}`,
              url,
              alt:
                item?.alt ??
                page.mediaAlt ??
                "Contenido relacionado con la publicación",
              type: item?.type ?? "image",
              poster: item?.poster ?? item?.thumbnail ?? item?.previewUrl,
              aspectRatio: item?.aspectRatio ?? null,
              objectFit: item?.objectFit ?? null,
              origin: "page",
              pageId,
              pageIndex,
              localIndex,
            });
            localIndex += 1;
          });
        }
      });
    }

    return combined;
  }, [mediaItems, safePost.pages]);

  const handleOpenReply = () => {
    setIsReplyModalOpen(true);
  };

  const handleOpenProfile = (event, profile = safePost) => {
    event?.stopPropagation();
    if (typeof onOpenProfile === "function" && profile) {
      onOpenProfile(profile);
    }
  };

  const handleClick = () => {
    if (isInteractive) {
      onSelect(safePost);
    }
  };

  const handleMediaClick = (event, targetIndex = 0) => {
    event?.stopPropagation();
    if (!mediaItems.length || !sharedMediaItems.length) return;

    setShowViewerComments(false);
    const targetItem = mediaItems[targetIndex];
    if (typeof onMediaSelect === "function") {
      onMediaSelect({
        mediaId: targetItem?.id ?? null,
        mediaIndex: targetIndex,
        mediaUrl: targetItem?.url ?? null,
      });
      return;
    }
    const sharedIndex = sharedMediaItems.findIndex(
      (item) =>
        (targetItem?.id && item.id === targetItem.id) ||
        (!targetItem?.id && item.url === targetItem?.url)
    );
    const nextIndex =
      sharedIndex >= 0 ? sharedIndex : Math.min(Math.max(targetIndex, 0), sharedMediaItems.length - 1);
    setActiveMediaIndex(nextIndex);
    setIsMediaViewerOpen(true);
  };

  const handleCloseMediaViewer = () => {
    setIsMediaViewerOpen(false);
    setShowViewerComments(false);
  };

  const handleCloseReplyModal = () => {
    setIsReplyModalOpen(false);
  };

  const handleReplySubmit = () => {
    setHasReplied(true);
  };

  const handleReputationClick = (event) => {
    event?.preventDefault();
    event?.stopPropagation();
    setIsReputationDialogOpen(true);
  };

  const handleCloseReputationDialog = () => {
    setIsReputationDialogOpen(false);
  };

  const handleNavigateMedia = (direction) => {
    setActiveMediaIndex((current) => {
      if (!sharedMediaItems.length) return current;
      const nextIndex =
        (current + direction + sharedMediaItems.length) % sharedMediaItems.length;
      return nextIndex;
    });
  };

  const handleOpenContributions = (event) => {
    event?.stopPropagation();
    if (typeof onSelect === "function") {
      onSelect(safePost);
      return;
    }
    if (typeof onOpenDiscussion === "function") {
      onOpenDiscussion(safePost);
    }
  };

  const handleToggleViewerComments = () => {
    setShowViewerComments((current) => !current);
  };

  const handleSelectViewerMedia = ({ mediaId, mediaUrl } = {}) => {
    if (!sharedMediaItems.length) return;
    let nextIndex = -1;
    if (mediaId) {
      nextIndex = sharedMediaItems.findIndex((item) => item.id === mediaId);
    }
    if (nextIndex < 0 && mediaUrl) {
      nextIndex = sharedMediaItems.findIndex((item) => item.url === mediaUrl);
    }
    if (nextIndex >= 0) {
      setActiveMediaIndex(nextIndex);
    }
  };

  const updateMediaPlaybackState = (mediaId, payload) => {
    if (!mediaId) return;
    setMediaPlaybackState((previous) => {
      const previousState = previous[mediaId] || { time: 0, isPlaying: false };
      return {
        ...previous,
        [mediaId]: {
          ...previousState,
          ...payload,
        },
      };
    });
  };

  const primaryMediaId = mediaItems[0]?.id || mediaItems[0]?.url;
  const primaryPlaybackState = primaryMediaId
    ? mediaPlaybackState[primaryMediaId]
    : undefined;
  const visibleMediaItems = mediaItems.slice(0, 4);
  const mediaGridClassName =
    visibleMediaItems.length > 1
      ? styles[`mediaGridCount${Math.min(visibleMediaItems.length, 4)}`]
      : "";
  const highlightedContribution = useMemo(() => {
    const comments = Array.isArray(safePost.comments) ? safePost.comments : [];
    if (!comments.length) return null;

    return comments.reduce((best, comment) => {
      if (!comment?.text) return best;
      if (!best) return comment;
      const bestScore = (best.likes ?? 0) - (best.dislikes ?? 0);
      const commentScore = (comment.likes ?? 0) - (comment.dislikes ?? 0);
      return commentScore > bestScore ? comment : best;
    }, null);
  }, [safePost.comments]);
  const canOpenContributions =
    typeof onSelect === "function" || typeof onOpenDiscussion === "function";
  const reputationState = getReputationState(safePost);
  const reputationToneClass = styles[`reputation${reputationState.status.replace("-", "")}`];
  const shouldShowReputation = showReputation && !safePost?.isPage;
  const reputationIconClassName = [
    reputationState.icon,
    styles.reputationIcon,
    reputationToneClass,
  ]
    .filter(Boolean)
    .join(" ");
  const reputationLabelClassName = [styles.reputationLabel, reputationToneClass]
    .filter(Boolean)
    .join(" ");
  const reputationTimeLabel = reputationState?.updatedLabel
    ? `Revisado hace ${reputationState.updatedLabel}`
    : null;

  const getPlaybackStateForMedia = (mediaId) =>
    mediaId && mediaPlaybackState[mediaId] ? mediaPlaybackState[mediaId] : undefined;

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
      onSelect(safePost);
    }
  };

  if (!hasPost) {
    return null;
  }

  const postCardClassName = [
    styles.postCard,
    isInteractive ? styles.postCardInteractive : "",
    isCompact ? styles.postCardCompact : "",
    showDivider ? "" : styles.postCardNoDivider,
    className,
  ]
    .filter(Boolean)
    .join(" ");
  const postContentClassName = [styles.postContent].filter(Boolean).join(" ");

  return (
    <article
      className={postCardClassName}
      onClick={handleClick}
      onKeyDown={handleKeyDown}
      role={isInteractive ? "button" : undefined}
      tabIndex={isInteractive ? 0 : undefined}
    >
      <header className={styles.postHeader}>
        <button
          type="button"
          className={`${styles.avatar} ${styles.avatarButton}`.trim()}
          onClick={(event) => handleOpenProfile(event, resolvedProfile ?? safePost)}
          aria-label={`Abrir perfil de ${resolvedDisplayName ?? "la cuenta"}`}
        >
          {authorAvatar ? (
            <img
              src={authorAvatar}
              alt={`Avatar de ${resolvedDisplayName ?? resolvedHandle ?? "la cuenta"}`}
              className={styles.avatarImage}
              loading="lazy"
            />
          ) : (
            <span className={styles.avatarInitials} aria-hidden="true">
              {authorInitials}
            </span>
          )}
        </button>

        <div className={postContentClassName}>
          <div className={styles.postMetaRow}>
            <button
              type="button"
              className={styles.authorButton}
              onClick={(event) => handleOpenProfile(event, resolvedProfile ?? safePost)}
              aria-label={`Abrir perfil de ${resolvedDisplayName ?? resolvedHandle ?? "la cuenta"}`}
            >
              <span className={styles.displayName}>{resolvedDisplayName}</span>
               {resolvedHandle ? (
                  <span className={styles.handle}>{resolvedHandle}</span>
                ) : null}
            </button>
            {showRelativeTime && safePost.time ? (
              <span className={styles.time}>· {safePost.time}</span>
            ) : null}
            {showTone && safePost.tone ? (
              <TagChip label={safePost.tone} variant="static" />
            ) : null}
          </div>
          <div className={styles.postMetaRowSecondary}>
            {shouldShowReputation ? (
              <button
                type="button"
                className={styles.reputationRow}
                onMouseDown={(event) => event.stopPropagation()}
                onClick={handleReputationClick}
                onKeyDown={(event) => event.stopPropagation()}
                aria-haspopup="dialog"
              >
                <i className={reputationIconClassName} aria-hidden="true"></i>
                <span className={reputationLabelClassName}>{reputationState.label}</span>
                {reputationTimeLabel ? (
                  <span className={styles.reputationTime}>· {reputationTimeLabel}</span>
                ) : null}
              </button>
            ) : null}
            {pageTagLabel ? <span className={styles.pageCount}>{pageTagLabel}</span> : null}
            {showPageCountTag && !pageTagLabel && totalPages > 1 ? (
              <span className={styles.pageCount}>{totalPages} páginas</span>
            ) : null}
          </div>
        </div>
      </header>
      <p className={styles.postText}>{safePost.text}</p>
      {showMedia && visibleMediaItems.length ? (
        <div
          className={`${styles.postMedia} ${
            visibleMediaItems.length > 1 ? styles.postMediaGrid : ""
          }`.trim()}
          style={
            visibleMediaItems.length === 1 && visibleMediaItems[0].aspectRatio
              ? { "--media-aspect-ratio": visibleMediaItems[0].aspectRatio }
              : undefined
          }
        >
          {visibleMediaItems.length === 1 ? (
            visibleMediaItems[0].type === "video" ? (
              <div className={styles.singleMedia}>
                <PostVideoPlayer
                  key={visibleMediaItems[0].id || visibleMediaItems[0].url}
                  source={visibleMediaItems[0].url}
                  poster={visibleMediaItems[0].poster}
                  alt={visibleMediaItems[0].alt || "Video de la publicación"}
                  objectFit={visibleMediaItems[0].objectFit}
                  onExpand={(event) => handleMediaClick(event, 0)}
                  variant="inline"
                  initialTime={primaryPlaybackState?.time ?? 0}
                  shouldPlay={primaryPlaybackState?.isPlaying}
                  onTimeSync={(time) =>
                    updateMediaPlaybackState(primaryMediaId, { time: time ?? 0 })
                  }
                  onPlayStateChange={(isPlaying) =>
                    updateMediaPlaybackState(primaryMediaId, {
                      isPlaying: !!isPlaying,
                    })
                  }
                />
              </div>
            ) : (
              <button
                type="button"
                className={`${styles.postMediaButton} ${styles.singleMedia}`.trim()}
                onClick={(event) => handleMediaClick(event, 0)}
                aria-label="Abrir imagen ampliada"
              >
                <img
                  src={visibleMediaItems[0].url}
                  alt={
                    visibleMediaItems[0].alt || "Contenido relacionado con la publicación"
                  }
                  style={
                    visibleMediaItems[0].objectFit
                      ? { objectFit: visibleMediaItems[0].objectFit }
                      : undefined
                  }
                  loading="lazy"
                />
              </button>
            )
          ) : (
            <div className={`${styles.mediaGrid} ${mediaGridClassName}`.trim()}>
              {visibleMediaItems.map((item, index) => {
                const mediaId = item.id || item.url || `${safePost.id}-media-${index}`;
                const playbackState = getPlaybackStateForMedia(mediaId);

                return (
                  <div key={mediaId} className={styles.mediaGridItem}>
                    {item.type === "video" ? (
                      <PostVideoPlayer
                        source={item.url}
                        poster={item.poster}
                        alt={item.alt || "Video de la publicación"}
                        objectFit={item.objectFit}
                        onExpand={(event) => handleMediaClick(event, index)}
                        variant="inline"
                        initialTime={playbackState?.time ?? 0}
                        shouldPlay={playbackState?.isPlaying}
                        onTimeSync={(time) =>
                          updateMediaPlaybackState(mediaId, { time: time ?? 0 })
                        }
                        onPlayStateChange={(isPlaying) =>
                          updateMediaPlaybackState(mediaId, {
                            isPlaying: !!isPlaying,
                          })
                        }
                      />
                    ) : (
                      <button
                        type="button"
                        className={`${styles.postMediaButton} ${styles.mediaGridButton}`.trim()}
                        onClick={(event) => handleMediaClick(event, index)}
                        aria-label="Abrir imagen ampliada"
                      >
                        <img
                          src={item.url}
                          alt={item.alt || "Contenido relacionado con la publicación"}
                          style={item.objectFit ? { objectFit: item.objectFit } : undefined}
                          loading="lazy"
                        />
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      ) : null}
      {highlightedContribution ? (
        <div className={styles.communityNote}>
          <span className={styles.communityNoteLabel}>Aportación más valorada</span>
          <p className={styles.communityNoteText}>{highlightedContribution.text}</p>
          {canOpenContributions ? (
            <button
              type="button"
              className={styles.communityNoteAction}
              onClick={handleOpenContributions}
            >
              Ver más aportaciones
            </button>
          ) : (
            <span className={styles.communityNoteActionText}>Ver más aportaciones</span>
          )}
        </div>
      ) : null}
      {(showTimestamp || showComments) && safePost.postedAt ? (
        <div
          className={`${styles.postTimestamp} ${
            showTimestampDivider ? "" : styles.postTimestampNoDivider
          }`.trim()}
        >
          <time dateTime={safePost.postedAt}>{formatAbsoluteTime(safePost.postedAt)}</time>
        </div>
      ) : null}
      {showActions ? (
        <PostActions
          post={safePost}
          stats={safePost.stats}
          onReply={handleOpenReply}
          replyActive={hasReplied}
          variant={variant}
          showEditShortcut={isCurrentUserPost && typeof onEditPost === "function"}
          onEditPost={onEditPost}
          {...postActionsProps}
          {...(onOpenDiscussion
            ? isCurrentUserPost
              ? {}
              : {
                  showDiscussionShortcut: true,
                  onOpenDiscussion: handleOpenReply,
                }
            : {})}
        />
      ) : null}
      {showComments ? (
        <PostComments
          comments={orderedComments ?? safePost.comments ?? []}
          selectedCommentId={selectedCommentId}
          selectedComment={selectedComment}
          selectedReplies={selectedReplies}
          onSelectComment={onSelectComment}
          onReplySelect={onReplyTargetSelect}
          onOpenProfile={onOpenProfile}
          commentReactions={commentReactions}
          replyReactions={replyReactions}
          onCommentLike={onCommentLike}
          onCommentDislike={onCommentDislike}
          onReplyLike={onReplyLike}
          onReplyDislike={onReplyDislike}
          renderReactionButtons={renderReactionButtons}
          variant={variant}
        />
      ) : null}
      {isMediaViewerOpen ? (
        <PostMediaViewer
          post={safePost}
          mediaItems={sharedMediaItems}
          activeIndex={activeMediaIndex}
          totalMediaCount={sharedMediaItems.length}
          showComments={showViewerComments}
          onToggleComments={handleToggleViewerComments}
          onClose={handleCloseMediaViewer}
          onNext={() => handleNavigateMedia(1)}
          onPrevious={() => handleNavigateMedia(-1)}
          onOpenProfile={handleOpenProfile}
          mediaPlaybackState={mediaPlaybackState}
          onMediaPlaybackStateChange={updateMediaPlaybackState}
          onSelectMedia={handleSelectViewerMedia}
          {...mediaViewerProps}
        />
      ) : null}
      <ReplyModal
        isOpen={isReplyModalOpen}
        onClose={handleCloseReplyModal}
        onSubmit={handleReplySubmit}
        onOpenProfile={handleOpenProfile}
        post={safePost}
        allowDiscussion={allowDiscussion}
      />
      <ConfirmationDialog
        isOpen={isReputationDialogOpen}
        title={`Confiabilidad: ${reputationState.label}`}
        description={reputationState.description}
        closeLabel="Cerrar"
        onClose={handleCloseReputationDialog}
      />
    </article>
  );
}
