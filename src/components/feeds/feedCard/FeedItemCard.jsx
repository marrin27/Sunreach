import { useMemo, useState } from "react";

import { useFeedInteraction } from "../../../shared/contexts/FeedInteractionContext";
import { useNewsProfileAction } from "../../../shared/contexts/NewsProfileContext";
import { getProfileByHandle } from "../../../shared/repositories/profile/selectors";
import { FeedMediaViewer } from "../media/FeedMediaViewer";
import FeedItemHeader from "./parts/FeedItemHeader/FeedItemHeader";
import FeedItemBody from "./parts/FeedItemBody/FeedItemBody";
import FeedItemSecondaryMenu from "./parts/FeedItemSecondaryMenu/FeedItemSecondaryMenu";
import ReplyModal from "../replyModal/ReplyModal";
import { useFeedItemMediaViewer } from "./hooks/useFeedItemMediaViewer";
import { normalizeMediaCollection, normalizeMediaItem } from "../shared/media/normalizeMediaItem";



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
    // Evitamos lanzar una excepción en render para no forzar el fallback de
    // sincronización de React en modo concurrente.
    // Mantenemos el diagnóstico visible en consola para corregir el contrato.
    // eslint-disable-next-line no-console
    console.error(
      `Invalid feed styles contract for type ${itemType}. Missing: ${missingKeys.join(", ")}`
    );
    return;
  }
}

const ITEM_TYPE = {
  news: "news",
  opinion: "opinion",
};

function logFeedCardDebug(step, payload) {
  if (process.env.NODE_ENV === "production") return;
  // eslint-disable-next-line no-console
  console.log(`[viewport-debug][feed-card] ${step}`, payload);
}

export default function FeedItemCard({
  item,
  feedItem,
  config,
  onSelect,
  onOpenProfile,
  onReportToForum,
  canModerateForumContent = false,
  className = "",
  onEditNews,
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
      onEditNews={onEditNews}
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
  onEditNews,
}) {
  const styles = config.styles;
  const itemType = config.type ?? "news";

  validateFeedStylesContract(styles, itemType);
  const mediaItems = useMemo(
    () => (Array.isArray(feedItem.media) ? feedItem.media : []),
    [feedItem.media]
  );
  const links = Array.isArray(feedItem.links) ? feedItem.links : [];
  const normalizedMediaItems = useMemo(
    () =>
      normalizeMediaCollection(mediaItems, {
        idFactory: (_, index) => `${feedItem.id ?? itemType}-media-${index}`,
        defaultAlt: "Contenido adjunto",
      }),
    [feedItem.id, mediaItems, itemType]
  );
  const aggregatedViewerMediaItems = useMemo(() => {
    const baseItems = normalizedMediaItems.map((mediaItem, index) => ({
      ...mediaItem,
      origin: "news",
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
        const normalizedPageMainMedia = normalizeMediaItem(page.media, {
          idFallback: `${pageIdentifier}-media-main`,
          defaultAlt: page.mediaAlt ?? "Contenido relacionado con la publicación",
        });

        if (normalizedPageMainMedia) {
          pageMediaItems.push({
            ...normalizedPageMainMedia,
            origin: "page",
            pageId: page.id ?? null,
            pageIndex,
            localIndex,
          });
          localIndex += 1;
        }
      }

      (page.attachments?.media ?? []).forEach((pageMedia) => {
        const normalizedPageMedia = normalizeMediaItem(pageMedia, {
          idFallback: `${pageIdentifier}-attachment-${localIndex}`,
          defaultAlt: page.mediaAlt ?? "Contenido relacionado con la publicación",
        });

        if (!normalizedPageMedia) return;

        pageMediaItems.push({
          ...normalizedPageMedia,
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

  const { openFeedDetail, openNewsDetail, openOpinionDetail } = useFeedInteraction();
  const contextOpenProfile = useNewsProfileAction();
  const mediaViewer = useFeedItemMediaViewer(aggregatedViewerMediaItems, item?.id);
  const [isReplyModalOpen, setIsReplyModalOpen] = useState(false);
  const [replyModalInitialMode, setReplyModalInitialMode] = useState("comentarios");
  const defaultSelectHandler =
    itemType === ITEM_TYPE.opinion ? openOpinionDetail : openNewsDetail;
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
    logFeedCardDebug("card-click", {
      itemId: item?.id ?? null,
      itemType,
      isInteractive,
    });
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
    const canOpenMediaRoute = typeof openFeedDetail === "function";
    logFeedCardDebug("media-click", {
      itemId: item?.id ?? null,
      itemType,
      mediaId: selectedMediaItem?.id ?? null,
      mediaType: selectedMediaItem?.type ?? null,
      isInteractive,
      canOpenMediaRoute,
    });
    if (isInteractive && selectedMediaItem?.id && canOpenMediaRoute) {
      const mediaType = selectedMediaItem?.type === "video" ? "video" : "photo";
      handlePrimarySelect(item, { mediaId: selectedMediaItem.id, mediaType });
      return;
    }

    mediaViewer.openMediaViewer(index);
  };

  const handleOpenReplyModal = (mode = "comentarios") => {
    setReplyModalInitialMode(mode === "discursion" ? "discursion" : "comentarios");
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
        handleDiscussionShortcut={handleOpenReplyModal}
        mediaPlaybackState={mediaViewer.mediaPlaybackState}
        onMediaPlaybackStateChange={handleMediaPlaybackStateChange}
        onOpenCommunityContribution={handleOpenCommunityContribution}
        onEditNews={onEditNews}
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
        news={mappedItem}
        allowDiscussion
        initialMode={replyModalInitialMode}
        onOpenProfile={handleOpenProfile}
      />
    </article>
  );
}

export { ITEM_TYPE as FEED_ITEM_TYPE };
