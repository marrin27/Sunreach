import partStyles from "./FeedItemBody.module.css";
import FeedItemActions from "../../actions/FeedItemActionsBar";
import { buildFeedItemActions } from "../../actions/actionsFactory";
import FeedItemMediaGrid from "./FeedItemMediaGrid";
import FeedItemLinkPreviews from "./FeedItemLinkPreviews";
import FeedVideoPlayer from "../../media/FeedVideoPlayer";
import { getReputationState } from "../../../../shared/utils/reputation";

function resolveLinkLabel(link, fallbackIndex) {
  if (!link) return `Fuente ${fallbackIndex + 1}`;

  if (typeof link === "string") {
    try {
      return new URL(link).hostname.replace(/^www\./, "");
    } catch {
      return link;
    }
  }

  if (typeof link === "object") {
    if (link.label) return link.label;
    if (link.title) return link.title;
    if (link.domain) return link.domain;
    if (link.url) {
      try {
        return new URL(link.url).hostname.replace(/^www\./, "");
      } catch {
        return link.url;
      }
    }
  }

  return `Fuente ${fallbackIndex + 1}`;
}

function normalizeCommunityMediaItems(highlightedContribution) {
  const attachmentsMedia = Array.isArray(highlightedContribution?.attachments?.media)
    ? highlightedContribution.attachments.media
    : [];

  if (attachmentsMedia.length) {
    return attachmentsMedia
      .map((entry, index) => {
        if (!entry) return null;
        if (typeof entry === "string") {
          return {
            id: `community-media-${index}`,
            type: "image",
            url: entry,
            alt: "Adjunto de nota comunitaria",
          };
        }

        const url = entry.url ?? entry.src ?? entry.previewUrl;
        if (!url) return null;

        return {
          id: entry.id ?? `community-media-${index}`,
          type: entry.type === "video" ? "video" : "image",
          url,
          alt: entry.alt ?? "Adjunto de nota comunitaria",
          poster: entry.poster ?? entry.thumbnail,
        };
      })
      .filter(Boolean);
  }

  const fallbackMedia = highlightedContribution?.media;
  if (!fallbackMedia) return [];

  if (typeof fallbackMedia === "string") {
    return [{ id: "community-media-fallback", type: "image", url: fallbackMedia, alt: "Adjunto de nota comunitaria" }];
  }

  const mediaUrl = fallbackMedia.url ?? fallbackMedia.src ?? fallbackMedia.previewUrl;
  if (!mediaUrl) return [];

  return [
    {
      id: fallbackMedia.id ?? "community-media-fallback",
      type: fallbackMedia.type === "video" ? "video" : "image",
      url: mediaUrl,
      alt: fallbackMedia.alt ?? "Adjunto de nota comunitaria",
      poster: fallbackMedia.poster ?? fallbackMedia.thumbnail,
    },
  ];
}

export default function FeedItemBody({
  item,
  feedItem,
  bodyText,
  links,
  normalizedMediaItems,
  styles,
  config,
  mappedItem,
  isInteractive,
  handlePrimarySelect,
  handleMediaClick,
  handleDiscussionShortcut,
  mediaPlaybackState,
  onMediaPlaybackStateChange,
}) {
  const reputationState = getReputationState(item);
  const hasNegativeReputation = reputationState?.status === "dudosa" || reputationState?.status === "falsa";
  const communityContributions = Array.isArray(item?.comments)
    ? item.comments.filter(
        (comment) =>
          comment?.mode === "discursion" &&
          typeof comment?.text === "string" &&
          comment.text.trim().length > 0
      )
    : [];
  const highlightedContribution = communityContributions.reduce((best, current) => {
    if (!best) return current;
    const bestScore = Number(best?.likes ?? 0) - Number(best?.dislikes ?? 0);
    const currentScore = Number(current?.likes ?? 0) - Number(current?.dislikes ?? 0);
    return currentScore > bestScore ? current : best;
  }, null);
  const shouldShowCommunityNote = Boolean(highlightedContribution) && hasNegativeReputation;
  const communityMediaItems = shouldShowCommunityNote
    ? normalizeCommunityMediaItems(highlightedContribution)
    : [];
  const communityLinks = shouldShowCommunityNote
    ? (Array.isArray(highlightedContribution?.attachments?.links)
        ? highlightedContribution.attachments.links
        : Array.isArray(highlightedContribution?.links)
          ? highlightedContribution.links
          : [])
    : [];

  return (
    <div className={styles.body}>
      {bodyText ? <p className={styles.bodyText}>{bodyText}</p> : null}
      {config.renderBodyExtras?.({ item, feedItem })}
      <FeedItemMediaGrid
        mediaItems={normalizedMediaItems}
        onMediaSelect={handleMediaClick}
        classes={styles.mediaClasses}
        imageAriaLabel="Abrir imagen ampliada"
        getItemKey={(mediaItem, index) => mediaItem.id ?? `${feedItem.id}-media-${index}`}
        renderVideo={(mediaItem, index) => {
          const mediaId = mediaItem.id ?? mediaItem.url;
          const playbackState = (mediaId && mediaPlaybackState?.[mediaId]) || { time: 0, isPlaying: false };
          return (
            <FeedVideoPlayer
              source={mediaItem.url}
              poster={mediaItem.poster}
              alt={mediaItem.alt || "Video"}
              objectFit={mediaItem.objectFit}
              variant="inline"
              onExpand={(event) => handleMediaClick(event, index)}
              initialTime={playbackState.time}
              shouldPlay={playbackState.isPlaying}
              onTimeSync={(time) => onMediaPlaybackStateChange?.(mediaId, { time })}
              onPlayStateChange={(isPlaying) => onMediaPlaybackStateChange?.(mediaId, { isPlaying })}
            />
          );
        }}
      />

      {!normalizedMediaItems.length ? (
        <FeedItemLinkPreviews
          links={links}
          classes={styles.linkClasses}
          onLinkClick={(event) => event?.stopPropagation()}
          maxItems={1}
        />
      ) : null}

      {shouldShowCommunityNote ? (
        <section className={partStyles.communityNote} aria-label="Nota de la comunidad">
          <header className={partStyles.communityNoteHeader}>
            <i className="fa-solid fa-circle-info" aria-hidden="true"></i>
            <span>Los lectores añadieron contexto</span>
          </header>
          <p className={partStyles.communityNoteText}>{highlightedContribution.text}</p>

          {communityMediaItems.length ? (
            <div className={partStyles.communityNoteMediaList}>
              {communityMediaItems.map((mediaItem) =>
                mediaItem.type === "video" ? (
                  <video
                    key={mediaItem.id}
                    className={partStyles.communityNoteVideo}
                    controls
                    playsInline
                    muted
                    preload="metadata"
                    poster={mediaItem.poster}
                  >
                    <source src={mediaItem.url} />
                  </video>
                ) : (
                  <img
                    key={mediaItem.id}
                    className={partStyles.communityNoteImage}
                    src={mediaItem.url}
                    alt={mediaItem.alt}
                    loading="lazy"
                  />
                )
              )}
            </div>
          ) : null}

          {communityLinks.length ? (
            <ul className={partStyles.communityNoteLinks}>
              {communityLinks.map((link, index) => {
                const url = typeof link === "string" ? link : link?.url;
                if (!url) return null;

                return (
                  <li key={`${url}-${index}`}>
                    <a href={url} target="_blank" rel="noreferrer" onClick={(event) => event.stopPropagation()}>
                      {resolveLinkLabel(link, index)}
                    </a>
                  </li>
                );
              })}
            </ul>
          ) : null}
        </section>
      ) : null}

      <div className={`${styles.actionsRow} ${partStyles.actionsRow}`.trim()}>
        <FeedItemActions
          item={mappedItem}
          actionItems={buildFeedItemActions("post")}
          stats={mappedItem.stats}
          onReply={isInteractive ? () => handlePrimarySelect(item) : undefined}
          showDiscussionShortcut={isInteractive}
          onOpenDiscussion={isInteractive ? handleDiscussionShortcut : undefined}
        />
      </div>
    </div>
  );
}
