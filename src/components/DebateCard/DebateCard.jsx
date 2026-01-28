import { useEffect, useMemo, useState } from "react";

import styles from "./DebateCard.module.css";
import { formatAbsoluteTime } from "../../shared/utils/date";
import { formatDebateStatus } from "./DebateCard.data";
import PostVideoPlayer from "../PostVideoPlayer/PostVideoPlayer";
import PostActions from "../Post/PostActions/PostActions";
import { PostMediaViewer } from "../PostMediaViewer";
import { DebateDetailPanel } from "../DebateDetailPanel";
import { fetchLinkPreviewData, getLinkPreviewData } from "../../shared/utils/links";

export default function DebateCard({
  debate,
  onSelect,
  onOpenProfile,
  className = "",
}) {
  const mediaItems = useMemo(
    () => (Array.isArray(debate?.media) ? debate.media.filter(Boolean) : []),
    [debate?.media]
  );
  const links = useMemo(
    () => (Array.isArray(debate?.links) ? debate.links.filter(Boolean) : []),
    [debate?.links]
  );
  const [linkPreviews, setLinkPreviews] = useState([]);

  useEffect(() => {
    let isActive = true;

    const resolvePreviews = async () => {
      if (!links.length) {
        if (isActive) setLinkPreviews([]);
        return;
      }

      const results = await Promise.all(
        links.map(async (link) => {
          const preview = getLinkPreviewData(link);
          if (preview?.title || preview?.image) {
            return preview;
          }
          const url = typeof link === "string" ? link : link?.url;
          if (!url) return null;
          return fetchLinkPreviewData(url);
        })
      );

      if (isActive) {
        setLinkPreviews(results.filter((item) => item?.title || item?.image));
      }
    };

    resolvePreviews();

    return () => {
      isActive = false;
    };
  }, [links]);
  const visibleMediaItems = mediaItems.slice(0, 4);
  const mediaGridClassName =
    visibleMediaItems.length > 1
      ? styles[`mediaGridCount${Math.min(visibleMediaItems.length, 4)}`]
      : "";

  const [isMediaViewerOpen, setIsMediaViewerOpen] = useState(false);
  const [activeMediaIndex, setActiveMediaIndex] = useState(0);
  const [showViewerComments, setShowViewerComments] = useState(false);
  const [mediaPlaybackState, setMediaPlaybackState] = useState({});

  const debateId = debate?.id ?? "debate";
  const buildMediaItems = useMemo(
    () =>
      mediaItems.map((item, index) => ({
        id: item.id ?? `${debateId}-media-${index}`,
        url: item.url,
        alt: item.alt ?? "Contenido del debate",
        type: item.type ?? "image",
        poster: item.poster ?? item.thumbnail,
        aspectRatio: item.aspectRatio ?? null,
        objectFit: item.objectFit ?? null,
        origin: "post",
        pageId: null,
        pageIndex: null,
        localIndex: index,
      })),
    [debateId, mediaItems]
  );

  if (!debate) {
    return null;
  }

  const isInteractive = typeof onSelect === "function";
  const createdByProfile = debate.createdBy ?? {};
  const displayName = createdByProfile.displayName ?? debate.displayName;
  const handle = createdByProfile.handle ?? debate.handle;
  const initials = createdByProfile.initials ?? debate.initials;
  const avatarUrl = createdByProfile.avatarUrl ?? debate.avatarUrl;
  const avatarColor = createdByProfile.avatarColor ?? "#2563eb";
  const status = formatDebateStatus({
    status: debate.status,
    participantCount: debate.participantCount,
  });
  const primaryMedia = mediaItems[0]
    ? {
        ...mediaItems[0],
        type: mediaItems[0].type ?? "image",
      }
    : null;
  const mappedPost = {
    id: debate.id,
    displayName: displayName ?? "",
    handle: handle ?? "",
    initials,
    avatarUrl: createdByProfile.avatarUrl ?? debate.avatarUrl ?? null,
    avatarColor: createdByProfile.avatarColor ?? debate.avatarColor ?? null,
    text: debate.context,
    postedAt: debate.postedAt,
    media: primaryMedia,
    attachments: {
      media: mediaItems.slice(1),
      links,
    },
    comments: debate.comments ?? [],
    debateSource: debate,
    stats: debate.stats ?? {
      replies: 0,
      retweets: 0,
      likes: 0,
      dislikes: 0,
      views: 0,
    },
  };


  const handleClick = () => {
    if (isInteractive) {
      onSelect?.(debate);
    }
  };

  const handleKeyDown = (event) => {
    if (!isInteractive) {
      return;
    }

    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      onSelect?.(debate);
    }
  };

  const handleOpenProfileClick = (event) => {
    event?.stopPropagation();
    onOpenProfile?.(createdByProfile);
  };

  const handleMediaClick = (event, index = 0) => {
    event?.stopPropagation();
    if (!buildMediaItems.length) {
      return;
    }
    setShowViewerComments(false);
    setActiveMediaIndex(index);
    setIsMediaViewerOpen(true);
  };

  const handleCloseMediaViewer = () => {
    setIsMediaViewerOpen(false);
    setShowViewerComments(false);
  };

  const handleNavigateMedia = (direction) => {
    setActiveMediaIndex((current) => {
      if (!buildMediaItems.length) return current;
      const nextIndex =
        (current + direction + buildMediaItems.length) % buildMediaItems.length;
      return nextIndex;
    });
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

  const handleToggleViewerComments = () => {
    setShowViewerComments((current) => !current);
  };

  const handleSelectViewerMedia = ({ mediaId, mediaUrl } = {}) => {
    if (!buildMediaItems.length) return;
    let nextIndex = -1;
    if (mediaId) {
      nextIndex = buildMediaItems.findIndex((item) => item.id === mediaId);
    }
    if (nextIndex < 0 && mediaUrl) {
      nextIndex = buildMediaItems.findIndex((item) => item.url === mediaUrl);
    }
    if (nextIndex >= 0) {
      setActiveMediaIndex(nextIndex);
    }
  };

  const handleLinkClick = (event) => {
    event?.stopPropagation();
  };

  const cardClassName = [
    styles.debateCard,
    isInteractive ? styles.debateCardInteractive : "",
    className,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <article
      className={cardClassName}
      onClick={handleClick}
      onKeyDown={handleKeyDown}
      role={isInteractive ? "button" : undefined}
      tabIndex={isInteractive ? 0 : undefined}
    >
      <header className={styles.header}>
        <button
          type="button"
          className={styles.avatarButton}
          onClick={handleOpenProfileClick}
          aria-label={`Abrir perfil de ${displayName ?? ""}`.trim()}
        >
          {avatarUrl ? (
            <span className={styles.avatar}>
              <img
                className={styles.avatarImage}
                src={avatarUrl}
                alt={displayName ?? ""}
                loading="lazy"
              />
            </span>
          ) : (
            <span
              className={styles.avatar}
              aria-hidden="true"
              style={{ backgroundColor: avatarColor }}
            >
              <span className={styles.avatarInitials}>{initials}</span>
            </span>
          )}
        </button>
        <div className={styles.meta}>
          <div className={styles.metaRow}>
            <span className={styles.displayName}>{displayName}</span>
            <span className={styles.handle}>{handle}</span>
            <span className={styles.time}>· {formatAbsoluteTime(debate.postedAt)}</span>
          </div>
          <div className={styles.statusRow}>
            <span
              className={`${styles.statusBadge} ${
                debate.status === "active" ? styles.statusActive : styles.statusInactive
              }`.trim()}
            >
              {status.label}
            </span>
            {status.detail ? (
              <span className={styles.participants}>{status.detail}</span>
            ) : null}
          </div>
        </div>
      </header>
      <div className={styles.body}>
        <h3 className={styles.title}>{debate.title}</h3>
        <p className={styles.context}>{debate.context}</p>
        {visibleMediaItems.length ? (
          <div
            className={`${styles.debateMedia} ${
              visibleMediaItems.length > 1 ? styles.debateMediaGrid : ""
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
                    source={visibleMediaItems[0].url}
                    poster={visibleMediaItems[0].poster}
                    alt={visibleMediaItems[0].alt || "Video del debate"}
                    objectFit={visibleMediaItems[0].objectFit}
                    variant="inline"
                    onExpand={(event) => handleMediaClick(event, 0)}
                  />
                </div>
              ) : (
                <button
                  type="button"
                  className={styles.singleMedia}
                  onClick={(event) => handleMediaClick(event, 0)}
                  aria-label="Abrir imagen ampliada"
                >
                  <img
                    src={visibleMediaItems[0].url}
                    alt={visibleMediaItems[0].alt ?? ""}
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
                {visibleMediaItems.map((item, index) => (
                  <div
                    key={item.id ?? item.url ?? `${debate.id}-media-${index}`}
                    className={styles.mediaGridItem}
                  >
                    {item.type === "video" ? (
                      <PostVideoPlayer
                        source={item.url}
                        poster={item.poster}
                        alt={item.alt || "Video del debate"}
                        objectFit={item.objectFit}
                        variant="inline"
                        onExpand={(event) => handleMediaClick(event, index)}
                      />
                    ) : (
                      <button
                        type="button"
                        className={styles.mediaGridButton}
                        onClick={(event) => handleMediaClick(event, index)}
                        aria-label="Abrir imagen ampliada"
                      >
                        <img
                          src={item.url}
                          alt={item.alt || "Imagen del debate"}
                          style={item.objectFit ? { objectFit: item.objectFit } : undefined}
                          loading="lazy"
                        />
                      </button>
                    )}
                  </div>
                ))}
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
        <div className={styles.actionsRow}>
          <PostActions
            post={mappedPost}
            stats={mappedPost.stats}
            onReply={isInteractive ? () => onSelect?.(debate) : undefined}
          />
        </div>
      </div>
      {isMediaViewerOpen ? (
        <PostMediaViewer
          post={mappedPost}
          mediaItems={buildMediaItems}
          activeIndex={activeMediaIndex}
          totalMediaCount={buildMediaItems.length}
          showComments={showViewerComments}
          onToggleComments={handleToggleViewerComments}
          onClose={handleCloseMediaViewer}
          onNext={() => handleNavigateMedia(1)}
          onPrevious={() => handleNavigateMedia(-1)}
          onOpenProfile={onOpenProfile}
          mediaPlaybackState={mediaPlaybackState}
          onMediaPlaybackStateChange={updateMediaPlaybackState}
          onSelectMedia={handleSelectViewerMedia}
          DetailPanelComponent={DebateDetailPanel}
          detailPanelProps={{ debate }}
        />
      ) : null}
    </article>
  );
}
