import partStyles from "./FeedItemBody.module.css";
import FeedItemActions from "../../actions/FeedItemActionsBar";
import { buildFeedItemActions } from "../../actions/actionsFactory";
import FeedItemMediaGrid from "./FeedItemMediaGrid";
import FeedItemLinkPreviews from "./FeedItemLinkPreviews";
import FeedVideoPlayer from "../../media/FeedVideoPlayer";
import FeedCommunityNote from "../../shared/FeedCommunityNote";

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

      <FeedCommunityNote post={item} onClick={(event) => event.stopPropagation()} />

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
