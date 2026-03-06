import { useMemo, useState } from "react";

import { usePostInteraction } from "../../../shared/contexts/PostInteractionContext";
import { usePostProfileAction } from "../../../shared/contexts/PostProfileContext";
import { getProfileByHandle } from "../../../shared/data/profiles";
import { FeedMediaViewer } from "../media/FeedMediaViewer";
import FeedItemHeader from "./parts/FeedItemHeader";
import FeedItemBody from "./parts/FeedItemBody";
import FeedItemSecondaryMenu from "./parts/FeedItemSecondaryMenu";
import ReplyModal from "../replyModal/ReplyModal";
import { useFeedItemMediaViewer } from "./hooks/useFeedItemMediaViewer";



const REQUIRED_HEADER_CLASS_KEYS = [
  "container",
  "avatarButton",
  "metaWrapper",
  "primaryRow",
  "secondaryRow",
  "authorButton",
  "displayName",
  "handle",
  "time",
];

function validateFeedStylesContract(styles, itemType) {
  if (process.env.NODE_ENV === "production") {
    return;
  }

  const missingKeys = [];

  if (!styles?.card) {
    missingKeys.push("styles.card");
  }

  if (!styles?.menuWrapper) {
    missingKeys.push("styles.menuWrapper");
  }

  if (!styles?.headerClasses?.container) {
    missingKeys.push("styles.headerClasses.container");
  }

  REQUIRED_HEADER_CLASS_KEYS.forEach((key) => {
    if (!styles?.headerClasses?.[key]) {
      missingKeys.push(`styles.headerClasses.${key}`);
    }
  });

  if (missingKeys.length) {
    throw new Error(
      `Invalid feed styles contract for type ${itemType}. Missing: ${missingKeys.join(", ")}`
    );
  }
}

const ITEM_TYPE = {
  post: "post",
  opinion: "opinion",
};

export default function FeedItemCard({
  item,
  feedItem,
  config,
  onSelect,
  onOpenProfile,
  onReportToForum,
  canModerateForumContent = false,
  className = "",
  onEditPost,
}) {
  if (!item || !config || !feedItem) {
    return null;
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
      onEditPost={onEditPost}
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
  onEditPost,
}) {
  const styles = config.styles;
  const itemType = config.type ?? "post";

  validateFeedStylesContract(styles, itemType);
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
  const aggregatedViewerMediaItems = useMemo(() => {
    const baseItems = normalizedMediaItems.map((mediaItem, index) => ({
      ...mediaItem,
      origin: "post",
      pageId: null,
      pageIndex: null,
      localIndex: index,
    }));

    const pages = Array.isArray(item?.pages) ? item.pages : [];
    if (!pages.length) {
      return baseItems;
    }

    const pageItems = pages.flatMap((page, pageIndex) => {
      if (!page) return [];

      let localIndex = 0;
      const pageMediaItems = [];
      const pageIdentifier = page.id ?? `${item?.id ?? itemType}-page-${pageIndex}`;

      if (page.media) {
        const mediaIsVideo = typeof page.media === "object" && page.media.type === "video";
        const mediaUrl = typeof page.media === "string" ? page.media : page.media.url;

        if (mediaUrl) {
          pageMediaItems.push({
            id: page.media?.id ?? `${pageIdentifier}-media-main`,
            url: mediaUrl,
            alt:
              page.mediaAlt ?? page.media?.alt ?? "Contenido relacionado con la publicación",
            type: mediaIsVideo ? "video" : "image",
            poster: page.media?.poster ?? page.media?.previewUrl ?? page.media?.thumbnail,
            aspectRatio: page.media?.aspectRatio ?? null,
            objectFit: page.media?.objectFit ?? null,
            origin: "page",
            pageId: page.id ?? null,
            pageIndex,
            localIndex,
          });
          localIndex += 1;
        }
      }

      (page.attachments?.media ?? []).forEach((pageMedia) => {
        const mediaUrl =
          (typeof pageMedia === "string" && pageMedia) ||
          pageMedia?.url ||
          pageMedia?.previewUrl ||
          pageMedia?.src;

        if (!mediaUrl) return;

        pageMediaItems.push({
          id: pageMedia?.id ?? `${pageIdentifier}-attachment-${localIndex}`,
          url: mediaUrl,
          alt:
            pageMedia?.alt ??
            page.mediaAlt ??
            "Contenido relacionado con la publicación",
          type: pageMedia?.type ?? "image",
          poster: pageMedia?.poster ?? pageMedia?.thumbnail ?? pageMedia?.previewUrl,
          aspectRatio: pageMedia?.aspectRatio ?? null,
          objectFit: pageMedia?.objectFit ?? null,
          origin: "page",
          pageId: page.id ?? null,
          pageIndex,
          localIndex,
        });

        localIndex += 1;
      });

      return pageMediaItems;
    });

    return [...baseItems, ...pageItems];
  }, [item?.id, item?.pages, itemType, normalizedMediaItems]);

  const { openPostDetail, openOpinionDetail } = usePostInteraction();
  const contextOpenProfile = usePostProfileAction();
  const mediaViewer = useFeedItemMediaViewer(aggregatedViewerMediaItems, item?.id);
  const [isReplyModalOpen, setIsReplyModalOpen] = useState(false);
  const defaultSelectHandler =
    itemType === ITEM_TYPE.opinion ? openOpinionDetail : openPostDetail;
  const handlePrimarySelect =
    typeof onSelect === "function"
      ? onSelect
      : typeof defaultSelectHandler === "function"
        ? defaultSelectHandler
        : config.resolveSelect?.(onSelect);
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

  const handleOpenProfile = (eventOrProfile, maybeProfile) => {
    const hasEventShape =
      eventOrProfile && typeof eventOrProfile.stopPropagation === "function";

    if (hasEventShape) {
      eventOrProfile.stopPropagation();
    }

    const profileSource =
      maybeProfile ?? (hasEventShape ? item.createdBy ?? item : eventOrProfile) ?? item.createdBy ?? item;
    const resolvedProfile = getProfileByHandle(profileSource?.handle, profileSource);
    const openProfileAction = onOpenProfile ?? config.onOpenProfile ?? contextOpenProfile;

    if (typeof openProfileAction !== "function") {
      return;
    }

    if (hasEventShape) {
      openProfileAction(eventOrProfile, resolvedProfile ?? profileSource);
      return;
    }

    openProfileAction(resolvedProfile ?? profileSource);
  };

  const handleMediaClick = (event, index = 0) => {
    event?.stopPropagation();

    const selectedMediaItem = aggregatedViewerMediaItems[index] ?? normalizedMediaItems[index] ?? null;
    if (isInteractive && selectedMediaItem?.id) {
      handlePrimarySelect(item, { mediaId: selectedMediaItem.id });
      return;
    }

    mediaViewer.openMediaViewer(index);
  };

  const handleDiscussionShortcut = () => {
    setIsReplyModalOpen(true);
  };

  const handleOpenCommunityContribution = () => {
    if (!isInteractive) return;
    handlePrimarySelect(item, { conversationMode: "discursion" });
  };

  const handleMediaPlaybackStateChange = (mediaId, payload = {}) => {
    mediaViewer.updateMediaPlaybackState(mediaId, payload);
  };

  const handleCloseReplyModal = () => {
    setIsReplyModalOpen(false);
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
          timeLabel={header.timeLabel}
          showTime={header.showTime ?? true}
          clickableAuthor
          renderAvatar={() => config.renderAvatar?.({ item, feedItem })}
          renderSecondary={header.renderSecondary}
          renderPrimaryExtra={header.renderPrimaryExtra}
        />
      </header>

      <FeedItemBody
        item={item}
        feedItem={feedItem}
        bodyText={bodyText}
        links={links}
        normalizedMediaItems={normalizedMediaItems}
        styles={styles}
        config={config}
        mappedItem={mappedItem}
        isInteractive={isInteractive}
        handlePrimarySelect={handlePrimarySelect}
        handleMediaClick={handleMediaClick}
        handleDiscussionShortcut={handleDiscussionShortcut}
        mediaPlaybackState={mediaViewer.mediaPlaybackState}
        onMediaPlaybackStateChange={handleMediaPlaybackStateChange}
        onOpenCommunityContribution={handleOpenCommunityContribution}
        onEditPost={onEditPost}
      />

      {mediaViewer.isMediaViewerOpen && config.DetailPanelComponent ? (
        <FeedMediaViewer
          item={mappedItem}
          mediaItems={aggregatedViewerMediaItems}
          activeIndex={mediaViewer.activeMediaIndex}
          totalMediaCount={aggregatedViewerMediaItems.length}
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

      <ReplyModal
        isOpen={isReplyModalOpen}
        onClose={handleCloseReplyModal}
        onSubmit={handleCloseReplyModal}
        post={mappedItem}
        allowDiscussion
        initialMode="discursion"
        onOpenProfile={handleOpenProfile}
      />
    </article>
  );
}

export { ITEM_TYPE as FEED_ITEM_TYPE };
