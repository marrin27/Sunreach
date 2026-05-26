import { CURRENT_PROFILE_HANDLE } from "@/repositories/profile/currentUser";
import partStyles from "./FeedItemBody.module.css";
import FeedItemActions from "../../../actions/FeedItemActionsBar";
import { useI18n } from "@/i18n/I18nContext";
import { buildFeedItemActions } from "../../../actions/actionsFactory";
import FeedItemMediaGrid from "../FeedItemMediaGrid/FeedItemMediaGrid";
import FeedItemLinkPreviews from "../FeedItemLinkPreviews/FeedItemLinkPreviews";
import FeedVideoPlayer from "../../../media/FeedVideoPlayer";
import FeedCommunityNote from "../../../shared/FeedCommunityNote";
import { getReputationState } from "../../../news/reputationState";

/**
 * Renders the shared feed-card body for news-like entities.
 *
 * The body owns the card-level media preview, link preview fallback, community
 * note entry point, and action bar wiring. It receives behavior callbacks from
 * `FeedItemCard` so body controls can stop propagation without knowing the
 * route implementation.
 *
 * @param {object} props
 * @param {object} props.item Domain feed entity.
 * @param {object} props.feedItem Normalized feed-card entity.
 * @param {string} props.bodyText Text content to render.
 * @param {Array<object>} props.links Link preview data.
 * @param {Array<object>} props.normalizedMediaItems Media items for the card
 * grid.
 * @param {object} props.styles Adapter CSS class contract.
 * @param {object} props.config Adapter behavior/render config.
 * @param {object} props.mappedItem Entity shape used by the action bar.
 * @param {boolean} props.isInteractive Whether card actions can open detail.
 * @param {Function} props.handlePrimarySelect Primary detail open callback.
 * @param {Function} props.handleMediaClick Media click callback.
 * @param {Function} props.handleDiscussionShortcut Reply/discussion shortcut
 * callback.
 * @param {object} props.mediaPlaybackState Persisted playback state by media
 * id.
 * @param {Function} props.onMediaPlaybackStateChange Playback state update
 * callback.
 * @param {Function} props.onOpenCommunityContribution Community note callback.
 * @param {Function} props.onEditNews Edit callback for current-user items.
 * @param {Function} props.onVoteFeedItem Vote mutation callback.
 * @param {Function} props.onDeleteFeedItemVote Vote deletion callback.
 * @param {Function} props.onRepostFeedItem Repost mutation callback.
 * @returns {import("react").ReactElement} Feed-card body.
 */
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
  onOpenCommunityContribution,
  onEditNews,
  onVoteFeedItem,
  onDeleteFeedItemVote,
  onRepostFeedItem,
}) {
  const { t } = useI18n();
  const reputationState = getReputationState(item);
  const normalizedAuthorHandle =
    (feedItem?.author?.handle ?? item?.createdBy?.handle ?? item?.handle ?? "")
      .toString()
      .toLowerCase();
  const isCurrentUserItem =
    normalizedAuthorHandle &&
    normalizedAuthorHandle === CURRENT_PROFILE_HANDLE.toLowerCase();

  return (
    <div className={styles.body}>
      {bodyText ? <p className={styles.bodyText}>{bodyText}</p> : null}
      {config.renderBodyExtras?.({ item, feedItem })}
      <FeedItemMediaGrid
        mediaItems={normalizedMediaItems}
        onMediaSelect={handleMediaClick}
        classes={styles.mediaClasses}
        imageAriaLabel={t('media.openImageLabel', {}, 'Abrir imagen ampliada')}
        getItemKey={(mediaItem, index) => mediaItem.id ?? `${feedItem.id}-media-${index}`}
        renderVideo={(mediaItem, index) => {
          const mediaId = mediaItem.id ?? mediaItem.url;
          const hasPersistedPlayback = Boolean(mediaId && mediaPlaybackState && mediaId in mediaPlaybackState);
          const playbackState = hasPersistedPlayback
            ? mediaPlaybackState[mediaId]
            : { time: 0, isPlaying: false };
          return (
            <FeedVideoPlayer
              source={mediaItem.url}
              poster={mediaItem.poster}
              alt={mediaItem.alt || "Video"}
              objectFit={mediaItem.objectFit}
              variant="inline"
              onExpand={(event) => handleMediaClick(event, index)}
              initialTime={playbackState.time}
              shouldPlay={hasPersistedPlayback ? playbackState.isPlaying : undefined}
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

      <FeedCommunityNote
        news={item}
        reputationState={reputationState}
        onClick={(event) => event.stopPropagation()}
        onOpenContribution={onOpenCommunityContribution}
      />

      <div className={`${styles.actionsRow} ${partStyles.actionsRow}`.trim()}>
        <FeedItemActions
          item={mappedItem}
          actionItems={buildFeedItemActions("news")}
          stats={mappedItem.stats}
          onReply={isInteractive ? () => handleDiscussionShortcut("comentarios") : undefined}
          showDiscussionShortcut={isInteractive}
          onOpenContribution={isInteractive ? () => handleDiscussionShortcut("discursion") : undefined}
          showEditShortcut={isInteractive && isCurrentUserItem}
          onEditNews={isInteractive ? onEditNews : undefined}
          onVoteFeedItem={onVoteFeedItem}
          onDeleteFeedItemVote={onDeleteFeedItemVote}
          onRepostFeedItem={onRepostFeedItem}
        />
      </div>
    </div>
  );
}
