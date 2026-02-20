import { useMemo } from "react";

import PostCard from "../types/post/PostCard";
import OpinionCard from "../types/opinion/OpinionCard";
import FeedItemActions from "../actions/FeedItemActionsBar";
import { buildFeedItemActions } from "../actions/actionsFactory";
import { PostMediaViewer } from "../media/PostMediaViewer";
import PostVideoPlayer from "../media/PostVideoPlayer";
import FeedItemHeader from "./parts/FeedItemHeader";
import FeedItemLinkPreviews from "./parts/FeedItemLinkPreviews";
import FeedItemMediaGrid from "./parts/FeedItemMediaGrid";
import FeedItemSecondaryMenu from "./parts/FeedItemSecondaryMenu";
import { useFeedItemMediaViewer } from "./hooks/useFeedItemMediaViewer";


const ITEM_TYPE = {
  post: "post",
  opinion: "opinion",
};

const CARD_COMPONENT_BY_TYPE = {
  [ITEM_TYPE.post]: PostCard,
  [ITEM_TYPE.opinion]: OpinionCard,
};

export default function FeedItemCard({
  type = ITEM_TYPE.post,
  item,
  feedItem,
  config,
  onSelect,
  onOpenProfile,
  onReportToForum,
  canModerateForumContent = false,
  className = "",
}) {
  if (!item) {
    return null;
  }

  if (!config || !feedItem) {
    const CardComponent = CARD_COMPONENT_BY_TYPE[type] ?? PostCard;
    const itemPropName = type === ITEM_TYPE.opinion ? "opinion" : "post";
    return <CardComponent {...{ [itemPropName]: item }} onSelect={onSelect} onOpenProfile={onOpenProfile} onReportToForum={onReportToForum} canModerateForumContent={canModerateForumContent} className={className} />;
  }

  return (
    <BaseFeedItemCard
      item={item}
      feedItem={feedItem}
      config={config}
      onSelect={onSelect}
      onOpenProfile={onOpenProfile}
      onReportToForum={onReportToForum}
      canModerateForumContent={canModerateForumContent}
      className={className}
    />
  );
}

function BaseFeedItemCard({
  item,
  feedItem,
  config,
  onSelect,
  onOpenProfile,
  onReportToForum,
  canModerateForumContent,
  className,
}) {
  const styles = config.styles;
  const itemType = config.type ?? "post";
  const mediaItems = useMemo(
    () => (Array.isArray(feedItem.media) ? feedItem.media : []),
    [feedItem.media]
  );
  const links = Array.isArray(feedItem.links) ? feedItem.links : [];
  const normalizedMediaItems = useMemo(
    () =>
      mediaItems.map((mediaItem, index) => ({
        id: mediaItem.id ?? `${feedItem.id ?? itemType}-media-${index}`,
        url: mediaItem.url,
        alt: mediaItem.alt ?? "Contenido adjunto",
        type: mediaItem.type ?? "image",
        poster: mediaItem.poster ?? mediaItem.thumbnail,
        aspectRatio: mediaItem.aspectRatio ?? null,
        objectFit: mediaItem.objectFit ?? null,
      })),
    [feedItem.id, mediaItems, itemType]
  );

  const mediaViewer = useFeedItemMediaViewer(normalizedMediaItems);
  const handlePrimarySelect =
    typeof onSelect === "function" ? onSelect : config.resolveSelect?.(onSelect);
  const isInteractive = typeof handlePrimarySelect === "function";

  const cardClassName = [
    styles.card,
    isInteractive ? styles.cardInteractive : "",
    className,
  ]
    .filter(Boolean)
    .join(" ");

  const handleClick = () => {
    if (isInteractive) {
      handlePrimarySelect(item);
    }
  };

  const handleKeyDown = (event) => {
    if (!isInteractive) {
      return;
    }

    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      handlePrimarySelect(item);
    }
  };

  const handleOpenProfile = (event) => {
    event?.stopPropagation();
    (onOpenProfile ?? config.onOpenProfile)?.(event, item.createdBy ?? item);
  };

  const handleMediaClick = (event, index = 0) => {
    event?.stopPropagation();
    mediaViewer.openMediaViewer(index);
  };

  const mappedItem = config.mapToActionsItem?.(item, feedItem) ?? item;
  const header = config.buildHeader?.({ item, feedItem }) ?? {};
  const bodyText = config.getBodyText?.({ item, feedItem }) ?? feedItem.text;
  const detailPanelProps = config.buildDetailPanelProps?.(item) ?? {};

  return (
    <article
      className={cardClassName}
      onClick={handleClick}
      onKeyDown={handleKeyDown}
      role={isInteractive ? "button" : undefined}
      tabIndex={isInteractive ? 0 : undefined}
    >
      <div className={styles.menuWrapper}>
        <FeedItemSecondaryMenu
          type={itemType}
          item={feedItem.author}
          onReportToForum={onReportToForum ? () => onReportToForum(item) : null}
          canModerateForumContent={canModerateForumContent}
        />
      </div>

      <header>
        <FeedItemHeader
          classes={styles.headerClasses}
          onOpenProfile={handleOpenProfile}
          profile={item.createdBy ?? item}
          profileAriaLabel={`Abrir perfil de ${header.displayName ?? ""}`.trim()}
          displayName={header.displayName}
          handle={header.handle}
          forumRole={header.forumRole}
          timeLabel={header.timeLabel}
          clickableAuthor
          renderAvatar={() => config.renderAvatar?.({ item, feedItem })}
          renderSecondary={header.renderSecondary}
          renderPrimaryExtra={header.renderPrimaryExtra}
        />
      </header>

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
            <PostVideoPlayer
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

        <div className={styles.actionsRow}>
          <FeedItemActions
            item={mappedItem}
            actionItems={buildFeedItemActions(itemType)}
            stats={mappedItem.stats}
            onReply={isInteractive ? () => handlePrimarySelect(item) : undefined}
          />
        </div>
      </div>

      {mediaViewer.isMediaViewerOpen && config.DetailPanelComponent ? (
        <PostMediaViewer
          post={mappedItem}
          mediaItems={normalizedMediaItems}
          activeIndex={mediaViewer.activeMediaIndex}
          totalMediaCount={normalizedMediaItems.length}
          showComments={mediaViewer.showViewerComments}
          onToggleComments={mediaViewer.toggleViewerComments}
          onClose={mediaViewer.closeMediaViewer}
          onNext={() => mediaViewer.navigateMedia(1)}
          onPrevious={() => mediaViewer.navigateMedia(-1)}
          mediaPlaybackState={mediaViewer.mediaPlaybackState}
          onMediaPlaybackStateChange={mediaViewer.updateMediaPlaybackState}
          onSelectMedia={mediaViewer.selectViewerMedia}
          DetailPanelComponent={config.DetailPanelComponent}
          detailPanelProps={detailPanelProps}
        />
      ) : null}
    </article>
  );
}

export { ITEM_TYPE as FEED_ITEM_TYPE };
