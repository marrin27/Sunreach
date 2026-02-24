import partStyles from "./FeedItemBody.module.css";
import FeedItemActions from "../../actions/FeedItemActionsBar";
import { buildFeedItemActions } from "../../actions/actionsFactory";
import FeedItemMediaGrid from "./FeedItemMediaGrid";
import FeedItemLinkPreviews from "./FeedItemLinkPreviews";
import FeedVideoPlayer from "../../media/FeedVideoPlayer";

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
}) {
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
        renderVideo={(mediaItem, index) => (
          <FeedVideoPlayer
            source={mediaItem.url}
            poster={mediaItem.poster}
            alt={mediaItem.alt || "Video"}
            objectFit={mediaItem.objectFit}
            variant="inline"
            onExpand={(event) => handleMediaClick(event, index)}
          />
        )}
      />

      {!normalizedMediaItems.length ? (
        <FeedItemLinkPreviews
          links={links}
          classes={styles.linkClasses}
          onLinkClick={(event) => event?.stopPropagation()}
          maxItems={1}
        />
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
