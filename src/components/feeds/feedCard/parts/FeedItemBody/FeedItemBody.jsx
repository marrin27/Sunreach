import { CURRENT_PROFILE_HANDLE } from "../../../../../shared/domain/profiles";
import partStyles from "./FeedItemBody.module.css";
import FeedItemActions from "../../../actions/FeedItemActionsBar";
import { useI18n } from "../../../../../shared/contexts/I18nContext";
import { buildFeedItemActions } from "../../../actions/actionsFactory";
import FeedItemMediaGrid from "../FeedItemMediaGrid/FeedItemMediaGrid";
import FeedItemLinkPreviews from "../FeedItemLinkPreviews/FeedItemLinkPreviews";
import FeedVideoPlayer from "../../../media/FeedVideoPlayer";
import FeedCommunityNote from "../../../shared/FeedCommunityNote";
import { getReputationState } from "../../../../../shared/utils/reputation";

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
          onOpenDiscussion={isInteractive ? () => handleDiscussionShortcut("discursion") : undefined}
          showEditShortcut={isInteractive && isCurrentUserItem}
          onEditNews={isInteractive ? onEditNews : undefined}
        />
      </div>
    </div>
  );
}
