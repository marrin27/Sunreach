import { useEffect, useMemo, useRef, useState } from "react";
import PostActions from "./PostActions/PostActions";
import PostComments from "./PostComments/PostComments";
import styles from "./Post.module.css";
import TagChip from "../TagChip";
import { formatAbsoluteTime, formatPostRelativeTimeLabel } from "../../shared/utils/date";
import { getReputationState } from "../../shared/utils/reputation";
import { getLinkPreviewData } from "../../shared/utils/links";
import {
  CURRENT_PROFILE_HANDLE,
  getProfileByHandle,
  normalizeProfileHandle,
} from "../../shared/data/profiles";
import { PostMediaViewer } from "../PostMediaViewer";
import PostVideoPlayer from "../PostVideoPlayer/PostVideoPlayer";
import ReplyModal from "../ReplyModal/ReplyModal";
import useModalState from "../../shared/hooks/useModalState";
import ConfirmationDialog from "../ConfirmationDialog";
import { POST_SECONDARY_MENU_ITEMS } from "../../shared/constants/postSecondaryMenu";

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
  secondaryMeta = null,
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
  replyModalProps = {},
  onReportToForum,
  canModerateForumContent = false,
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
  const relativeTimeLabel = formatPostRelativeTimeLabel(safePost.postedAt, safePost.time ?? "");
  const authorForumRole = safePost.authorForumRole ?? null;
  const normalizedPostHandle = normalizeProfileHandle(
    resolvedHandle,
    safePost.id
  );
  const normalizedCurrentHandle = normalizeProfileHandle(CURRENT_PROFILE_HANDLE);
  const isCurrentUserPost =
    normalizedPostHandle && normalizedPostHandle === normalizedCurrentHandle;

  const handlePrimarySelect =
    typeof onSelect === "function"
      ? onSelect
      : typeof onOpenDiscussion === "function"
      ? onOpenDiscussion
      : typeof onEditPost === "function"
      ? onEditPost
      : null;
  const isInteractive = typeof handlePrimarySelect === "function";
  const [isMediaViewerOpen, setIsMediaViewerOpen] = useState(false);
  const [activeMediaIndex, setActiveMediaIndex] = useState(0);
  const [showViewerComments, setShowViewerComments] = useState(false);
  const [mediaPlaybackState, setMediaPlaybackState] = useState({});
  const {
    isOpen: isReplyModalOpen,
    openModal: openReplyModal,
    closeModal: closeReplyModal,
  } = useModalState();
  const [hasReplied, setHasReplied] = useState(false);
  const [isReputationDialogOpen, setIsReputationDialogOpen] = useState(false);
  const [isPostMenuOpen, setIsPostMenuOpen] = useState(false);
  const postMenuRef = useRef(null);
  const postMenuButtonRef = useRef(null);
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

  const linkPreviews = useMemo(() => {
    if (!Array.isArray(safePost.attachments?.links)) {
      return [];
    }

    return safePost.attachments.links
      .map((link) => getLinkPreviewData(link))
      .filter(Boolean);
  }, [safePost.attachments?.links]);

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
    openReplyModal();
  };

  const handleOpenProfile = (event, profile = safePost) => {
    event?.stopPropagation();
    if (typeof onOpenProfile === "function" && profile) {
      onOpenProfile(profile);
    }
  };

  const handleClick = () => {
    if (isInteractive) {
      handlePrimarySelect(safePost);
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

  const handleLinkClick = (event) => {
    event?.stopPropagation();
  };

  const handleCloseMediaViewer = () => {
    setIsMediaViewerOpen(false);
    setShowViewerComments(false);
  };

  const handleCloseReplyModal = () => {
    closeReplyModal();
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

  const mapContributionMediaItems = (comment) => {
    if (!comment) return [];

    const mediaSources = [];

    if (comment.media) {
      const mediaUrl = typeof comment.media === "string" ? comment.media : comment.media.url;
      if (mediaUrl) {
        mediaSources.push({
          id: `${comment.id ?? "comment"}-media-main`,
          url: mediaUrl,
          alt: comment.media?.alt ?? "Contenido relacionado con la aportación",
          type: comment.media?.type ?? "image",
          poster: comment.media?.poster ?? comment.media?.thumbnail ?? comment.media?.previewUrl,
          aspectRatio: comment.media?.aspectRatio ?? null,
          objectFit: comment.media?.objectFit ?? null,
        });
      }
    }

    if (Array.isArray(comment.attachments?.media)) {
      comment.attachments.media.forEach((item, index) => {
        const url =
          (typeof item === "string" && item) ||
          item?.url ||
          item?.previewUrl ||
          item?.src ||
          item?.thumbnail;

        if (!url) return;

        mediaSources.push({
          id: item?.id ?? `${comment.id ?? "comment"}-attachment-${index}`,
          url,
          alt: item?.alt ?? "Contenido relacionado con la aportación",
          type: item?.type ?? "image",
          poster: item?.poster ?? item?.thumbnail ?? item?.previewUrl,
          aspectRatio: item?.aspectRatio ?? null,
          objectFit: item?.objectFit ?? null,
        });
      });
    }

    return mediaSources;
  };

  const formatContributionLinkLabel = (link) => {
    if (!link) return "Enlace";
    if (typeof link === "string") return link;
    if (link.label) return link.label;
    if (link.title) return link.title;
    if (link.url) {
      try {
        const url = new URL(link.url);
        return url.hostname.replace("www.", "");
      } catch (error) {
        return link.url;
      }
    }
    return "Enlace";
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
    if (typeof onOpenDiscussion === "function") {
      onOpenDiscussion(safePost);
      return;
    }
    if (typeof onSelect === "function") {
      handlePrimarySelect(safePost);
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
    const comments = Array.isArray(safePost.comments)
      ? safePost.comments.filter((comment) => comment?.mode === "discursion")
      : [];
    if (!comments.length) return null;

    return comments.reduce((best, comment) => {
      if (!comment?.text) return best;
      if (!best) return comment;
      const bestScore = (best.likes ?? 0) - (best.dislikes ?? 0);
      const commentScore = (comment.likes ?? 0) - (comment.dislikes ?? 0);
      return commentScore > bestScore ? comment : best;
    }, null);
  }, [safePost.comments]);
  const highlightedContributionMedia = useMemo(
    () => mapContributionMediaItems(highlightedContribution),
    [highlightedContribution]
  );
  const highlightedContributionLinks = useMemo(() => {
    if (!highlightedContribution) return [];
    if (Array.isArray(highlightedContribution.attachments?.links)) {
      return highlightedContribution.attachments.links.filter(Boolean);
    }
    return [];
  }, [highlightedContribution]);
  const canOpenContributions =
    typeof onSelect === "function" || typeof onOpenDiscussion === "function";
  const reputationState = getReputationState(safePost);
  const shouldShowCommunityNote =
    highlightedContribution &&
    (reputationState.status === "dudosa" || reputationState.status === "falsa");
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

  useEffect(() => {
    if (!isPostMenuOpen) return;

  const handleClickOutside = (event) => {
    const clickedInsideMenu =
      postMenuRef.current && postMenuRef.current.contains(event.target);
    const clickedMenuButton =
      postMenuButtonRef.current && postMenuButtonRef.current.contains(event.target);

    if (!clickedInsideMenu && !clickedMenuButton) {
      setIsPostMenuOpen(false);
    }
  };

  const handleKeyDown = (event) => {
    if (event.key === "Escape") {
      setIsPostMenuOpen(false);
    }
  };

  document.addEventListener("mousedown", handleClickOutside);
  document.addEventListener("keydown", handleKeyDown);

  return () => {
    document.removeEventListener("mousedown", handleClickOutside);
    document.removeEventListener("keydown", handleKeyDown);
  };
  }, [isPostMenuOpen]);

  const handleKeyDown = (event) => {
    if (!isInteractive) return;

    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      handlePrimarySelect(safePost);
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

      <div
        className={styles.postMenuWrapper}
        onMouseDown={(e) => e.stopPropagation()}
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          ref={postMenuButtonRef}
          className={styles.postMenuButton}
          onClick={() => setIsPostMenuOpen((v) => !v)}
          aria-haspopup="menu"
          aria-expanded={isPostMenuOpen}
          aria-label="Opciones del post"
        >
          <i className="fa-solid fa-ellipsis-vertical" aria-hidden="true" />
        </button>

        {isPostMenuOpen ? (
          <div ref={postMenuRef} className={styles.postContextMenu} role="menu">
            <button
              type="button"
              className={styles.postContextMenuItem}
              role="menuitem"
              onClick={() => setIsPostMenuOpen(false)}
            >
              <i className="fa-solid fa-flag menuIcon" aria-hidden="true" />
              Denunciar / reportar noticia
            </button>

            {typeof onReportToForum === "function" ? (
              <button
                type="button"
                className={styles.postContextMenuItem}
                role="menuitem"
                onClick={() => {
                  onReportToForum(safePost);
                  setIsPostMenuOpen(false);
                }}
              >
                <i className="fa-solid fa-triangle-exclamation menuIcon" aria-hidden="true" />
                Avisar infracción de normas del foro
              </button>
            ) : null}

            {canModerateForumContent ? (
              <button
                type="button"
                className={styles.postContextMenuItem}
                role="menuitem"
                onClick={() => setIsPostMenuOpen(false)}
              >
                <i className="fa-solid fa-gavel menuIcon" aria-hidden="true" />
                Aplicar medida de moderación
              </button>
            ) : null}

            <button
              type="button"
              className={styles.postContextMenuItem}
              role="menuitem"
              onClick={() => setIsPostMenuOpen(false)}
            >
              <i className="fa-solid fa-bell-slash menuIcon" aria-hidden="true" />
              Silenciar noticia
            </button>

            <button
              type="button"
              className={styles.postContextMenuItem}
              role="menuitem"
              onClick={() => setIsPostMenuOpen(false)}
            >
              <i className="fa-solid fa-eye-slash menuIcon" aria-hidden="true" />
              No mostrar más esta noticia
            </button>

            <div className={styles.postContextMenuDivider} role="separator" />

            <button
              type="button"
              className={styles.postContextMenuItem}
              role="menuitem"
              onClick={() => setIsPostMenuOpen(false)}
            >
              <i className="fa-solid fa-user-plus menuIcon" aria-hidden="true" />
              Suscribirse a {resolvedDisplayName ?? (resolvedHandle ? `@${resolvedHandle}` : "usuario")}
            </button>

            <button
              type="button"
              className={styles.postContextMenuItem}
              role="menuitem"
              onClick={() => setIsPostMenuOpen(false)}
            >
              <i className="fa-solid fa-layer-group menuIcon" aria-hidden="true" />
              Ver aportaciones
            </button>

            {canModerateForumContent ? (
              <button
                type="button"
                className={styles.postContextMenuItem}
                role="menuitem"
                onClick={() => setIsPostMenuOpen(false)}
              >
                <i className="fa-solid fa-gavel menuIcon" aria-hidden="true" />
                Aplicar medida de moderación
              </button>
            ) : null}

            {POST_SECONDARY_MENU_ITEMS.map((item) => {
              if (item.type === "divider") {
                return <div key={item.id} className={styles.postContextMenuDivider} role="separator" />;
              }

              const resolvedLabel =
                item.id === "suscribirse-autor"
                  ? `Suscribirse a ${resolvedDisplayName ?? (resolvedHandle ? `@${resolvedHandle}` : "usuario")}`
                  : item.label;

              return (
                <button
                  key={item.id}
                  type="button"
                  className={styles.postContextMenuItem}
                  role="menuitem"
                  onClick={() => setIsPostMenuOpen(false)}
                >
                  <i className={`${item.icon} menuIcon`} aria-hidden="true" />
                  {resolvedLabel}
                </button>
              );
            })}

          </div>
        ) : null}
      </div>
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
            <div className={styles.metaRowPrimary}>
            <button
              type="button"
              className={styles.authorButton}
              onClick={(event) => handleOpenProfile(event, resolvedProfile ?? safePost)}
              aria-label={`Abrir perfil de ${resolvedDisplayName ?? resolvedHandle ?? "la cuenta"}`}
            >
              <span className={styles.displayName}>{resolvedDisplayName}</span>
              {authorForumRole ? (
                <span className={styles.forumRoleBadge}>{authorForumRole}</span>
              ) : null}
               {resolvedHandle ? (
                  <span className={styles.handle}>{resolvedHandle}</span>
                ) : null}
            </button>
            {showRelativeTime && relativeTimeLabel ? (
              <span className={styles.time}>· {relativeTimeLabel}</span>
            ) : null}
            {showTone && safePost.tone ? (
              <TagChip label={safePost.tone} variant="static" />
            ) : null}
          </div>
          </div>
          <div className={styles.metaRowSecondary}>
            {secondaryMeta ? (
              secondaryMeta
            ) : (
              <>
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
                    <span className={reputationLabelClassName}>
                      {reputationState.label}
                    </span>
                  </button>
                ) : null}
                {pageTagLabel ? (
                  <span className={styles.pageCount}>{pageTagLabel}</span>
                ) : null}
                {showPageCountTag && !pageTagLabel && totalPages > 1 ? (
                  <span className={styles.pageCount}>{totalPages} páginas</span>
                ) : null}
              </>
            )}
          </div>
        </div>
      </header>
      <p
        className={[styles.postText, isCompact ? styles.postTextCompact : ""]
          .filter(Boolean)
          .join(" ")}
      >
        {safePost.text}
      </p>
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
      {linkPreviews.length && !visibleMediaItems.length ? (
        <div className={styles.linkPreviewList}>
          {linkPreviews.slice(0, 1).map((link) => (
            <a
              key={link.url}
              href={link.url}
              className={styles.linkPreviewCard}
              target="_blank"
              rel="noreferrer"
              onClick={handleLinkClick}
            >
              {link.image ? (
                <div className={styles.linkPreviewMedia}>
                  <img
                    src={link.image}
                    alt={link.imageAlt || link.title}
                    loading="lazy"
                  />
                </div>
              ) : null}
              <div className={styles.linkPreviewContent}>
                <span className={styles.linkPreviewDomain}>{link.siteName}</span>
                <span className={styles.linkPreviewTitle}>{link.title}</span>
              </div>
            </a>
          ))}
        </div>
      ) : null}
      {shouldShowCommunityNote ? (
        <div className={styles.communityNote}>
          <div className={styles.communityNoteHeader}>
            <i
              className={`fa-solid fa-circle-info ${styles.communityNoteIcon}`}
              aria-hidden="true"
            ></i>
            <span className={styles.communityNoteLabel}>
              Los lectores añadieron contexto que tal vez deberías conocer
            </span>
          </div>
          <p className={styles.communityNoteText}>{highlightedContribution.text}</p>
          {highlightedContributionMedia.length ? (
            <div
              className={`${styles.communityNoteMedia} ${
                highlightedContributionMedia.length > 1
                  ? styles.communityNoteMediaGrid
                  : styles.communityNoteMediaSingle
              }`.trim()}
            >
              {highlightedContributionMedia.map((item) => (
                <figure
                  key={item.id ?? item.url}
                  className={styles.communityNoteMediaItem}
                  style={
                    item.aspectRatio
                      ? { "--media-aspect-ratio": item.aspectRatio }
                      : undefined
                  }
                >
                  {item.type === "video" ? (
                    <video
                      src={item.url}
                      className={styles.communityNoteMediaVisual}
                      style={item.objectFit ? { objectFit: item.objectFit } : undefined}
                      controls
                      playsInline
                      muted
                    ></video>
                  ) : (
                    <img
                      src={item.url}
                      alt={item.alt ?? "Contenido relacionado con la aportación"}
                      className={styles.communityNoteMediaVisual}
                      style={item.objectFit ? { objectFit: item.objectFit } : undefined}
                      loading="lazy"
                    />
                  )}
                </figure>
              ))}
            </div>
          ) : null}
          {highlightedContributionLinks.length ? (
            <div className={styles.communityNoteLinks}>
              {highlightedContributionLinks.map((link) => {
                const url = typeof link === "string" ? link : link?.url;
                if (!url) return null;
                return (
                  <a
                    key={url}
                    href={url}
                    className={styles.communityNoteLink}
                    target="_blank"
                    rel="noreferrer"
                  >
                    <i className="fa-solid fa-link" aria-hidden="true"></i>
                    <span>{formatContributionLinkLabel(link)}</span>
                  </a>
                );
              })}
            </div>
          ) : null}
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
        {...replyModalProps}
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
