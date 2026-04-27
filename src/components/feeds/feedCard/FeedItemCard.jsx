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
import {
  FEED_INTERACTION_ACTION,
  FEED_INTERACTION_RESULT,
  resolveFeedInteraction,
} from "../behavior/FeedInteractionRouter";
import { createFeedBehaviorContract } from "../behavior/FeedBehaviorContract";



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
  feedBehaviorContract = null,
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
      feedBehaviorContract={feedBehaviorContract}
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
  feedBehaviorContract,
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

  const { openFeedDetail, openFeedMedia, openNewsDetail, openOpinionDetail } = useFeedInteraction();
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
  const behaviorContract = useMemo(
    () =>
      createFeedBehaviorContract({
        ...feedBehaviorContract,
        entityType: feedBehaviorContract?.entityType ?? itemType,
        onOpenDetail:
          feedBehaviorContract?.onOpenDetail ??
          (isInteractive ? (entity, context = {}) => handlePrimarySelect(entity, context) : null),
        onOpenMedia:
          feedBehaviorContract?.onOpenMedia ??
          (typeof openFeedDetail === "function" && typeof openFeedMedia === "function"
            ? (entity, media, context = {}) =>
                openFeedMedia({
                  entityType: itemType,
                  entity,
                  options: {
                    ...context,
                    mediaId: media?.id,
                    mediaType: media?.type === "video" ? "video" : "photo",
                  },
                })
            : null),
        onOpenProfile: feedBehaviorContract?.onOpenProfile ?? onOpenProfile ?? config.onOpenProfile ?? contextOpenProfile,
        legacy: {
          onSelect,
          hasRegisteredDetailHandler: typeof defaultSelectHandler === "function",
          ...(feedBehaviorContract?.legacy ?? {}),
        },
      }),
    [
      config.onOpenProfile,
      contextOpenProfile,
      defaultSelectHandler,
      feedBehaviorContract,
      handlePrimarySelect,
      isInteractive,
      itemType,
      onOpenProfile,
      onSelect,
      openFeedDetail,
      openFeedMedia,
    ]
  );

  const cardClassName = [
    styles.card,
    isInteractive ? styles.cardInteractive : "",
    className,
  ]
    .filter(Boolean)
    .join(" ");

  const executeDetailOpen = (context = {}) => {
    const interaction = resolveFeedInteraction({
      action: FEED_INTERACTION_ACTION.card,
      entity: item,
      contract: behaviorContract,
      capabilities: { canOpenDetail: isInteractive },
    });

    if (interaction.type !== FEED_INTERACTION_RESULT.openDetail) {
      return;
    }

    interaction.contract.onOpenDetail?.(item, context);
  };

  const handleClick = () => {
    logFeedCardDebug("card-click", {
      itemId: item?.id ?? null,
      itemType,
      isInteractive,
    });
    executeDetailOpen();
  };

  const handleKeyDown = (event) => {
    if (!isInteractive) {
      return;
    }

    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      executeDetailOpen();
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
    const interaction = resolveFeedInteraction({
      action: FEED_INTERACTION_ACTION.profile,
      entity: item,
      profile: resolvedProfile ?? profileSource,
      contract: behaviorContract,
      capabilities: {
        canOpenProfile: Boolean(onOpenProfile ?? config.onOpenProfile ?? contextOpenProfile),
      },
    });

    if (interaction.type !== FEED_INTERACTION_RESULT.openProfile) {
      return;
    }

    if (hasEventShape) {
      interaction.contract.onOpenProfile(eventOrProfile, resolvedProfile ?? profileSource);
      return;
    }

    interaction.contract.onOpenProfile(resolvedProfile ?? profileSource);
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
    const mediaInteraction = resolveFeedInteraction({
      action: FEED_INTERACTION_ACTION.media,
      entity: item,
      media: selectedMediaItem,
      contract: behaviorContract,
      capabilities: { canOpenMedia: canOpenMediaRoute },
    });

    if (
      mediaInteraction.type === FEED_INTERACTION_RESULT.openMedia &&
      typeof mediaInteraction.contract.onOpenMedia === "function"
    ) {
      const mediaType = selectedMediaItem?.type === "video" ? "video" : "photo";
      mediaInteraction.contract.onOpenMedia(item, selectedMediaItem, {
        mediaId: selectedMediaItem.id,
        mediaType,
      });
      return;
    }

    mediaViewer.openMediaViewer(index);
  };

  const handleOpenReplyModal = (mode = "comentarios") => {
    setReplyModalInitialMode(mode === "discursion" ? "discursion" : "comentarios");
    setIsReplyModalOpen(true);
  };

  const handleOpenCommunityContribution = () => {
    executeDetailOpen({ conversationMode: "discursion" });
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
