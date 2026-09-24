import { useMemo, useState } from "react";

import { useFeedInteraction } from "@/components/feeds/behavior/context/FeedInteractionContext";
import { useFeedProfileAction } from "@/components/feeds/shared/context/FeedProfileContext";
import {
  deletePostVote,
  repostPost,
  votePost,
} from "@/features/feeds/repositories";
import { getUserByHandle } from "@/features/user/repositories/selectors";
import { FeedMediaViewer } from "@/components/feeds/media/FeedMediaViewer";
import FeedItemHeader from "@/components/feeds/feedCard/parts/FeedItemHeader/FeedItemHeader";
import FeedItemBody from "@/components/feeds/feedCard/parts/FeedItemBody/FeedItemBody";
import FeedItemSecondaryMenu from "@/components/feeds/feedCard/parts/FeedItemSecondaryMenu/FeedItemSecondaryMenu";
import ReplyModal from "@/components/feeds/replyModal/ReplyModal";
import { useFeedItemMediaViewer } from "@/components/feeds/feedCard/hooks/useFeedItemMediaViewer";
import { normalizeMediaCollection, normalizeMediaItem } from "@/components/feeds/shared/media/normalizeMediaItem";
import {
  POST_INTERACTION_ACTION,
  POST_INTERACTION_RESULT,
  resolvePostInteraction,
} from "@/components/feeds/behavior/FeedInteractionRouter";
import { createPostBehaviorContract } from "@/components/feeds/behavior/FeedBehaviorContract";
import { useI18n } from "@/i18n/I18nContext";



const REQUIRED_AVATAR_CLASS_KEYS = [
  "avatarClassName",
  "avatarImageClassName",
  "avatarInitialsClassName",
];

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

/**
 * Validates the CSS class contract required by the generic post card.
 *
 * Adapter configs own the visual classes for each post type. In
 * development this guard reports incomplete configs without throwing during
 * render, which keeps concurrent rendering recoverable while still surfacing the
 * contract issue.
 *
 * @param {object} styles Adapter style contract.
 * @param {string} itemType Post type being rendered.
 * @returns {void}
 */
function validatePostStylesContract(styles, itemType) {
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

  REQUIRED_AVATAR_CLASS_KEYS.forEach((key) => {
    if (!styles?.avatarClasses?.[key]) {
      missingKeys.push(`styles.avatarClasses.${key}`);
    }
  });

  if (missingKeys.length) {
    // Avoid throwing during render so React concurrent mode does not fall back
    // to a synchronous recovery path. The visible console diagnostic is enough
    // to correct the adapter contract during development.
    // eslint-disable-next-line no-console
    console.error(
      `Invalid post styles contract for type ${itemType}. Missing: ${missingKeys.join(", ")}`
    );
    return;
  }
}

const ITEM_TYPE = {
  news: "news",
  opinion: "opinion",
};
/**
 * Public guard for rendering a generic post card.
 *
 * The wrapper prevents partially hydrated data from reaching the hook-heavy
 * implementation below, keeping hook order stable while allowing callers to
 * skip incomplete feed entities.
 *
 * @param {object} props
 * @param {object|null} props.item Domain post entity.
 * @param {object|null} props.feedItem Normalized post-card entity.
 * @param {object|null} props.config Adapter config for the entity type.
 * @param {Function} props.onOpenProfile Profile open callback.
 * @param {Function} props.onReportToForum Forum report callback.
 * @param {boolean} [props.canModerateForumContent=false] Whether moderation
 * actions should be shown.
 * @param {string} [props.className=""] Extra class name for the card root.
 * @param {Function} props.onEditNews Edit callback.
 * @param {object|null} [props.feedBehaviorContract=null] Compatibility behavior
 * contract overriding default post interactions.
 * @returns {import("react").ReactElement|null} Post card or null.
 */
export default function PostCard({
  item,
  feedItem,
  config,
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
    <BasePostCard
      item={item}
      feedItem={feedItem}
      config={config}
      onOpenProfile={onOpenProfile}
      onReportToForum={onReportToForum}
      canModerateForumContent={canModerateForumContent}
      className={className}
      onEditNews={onEditNews}
      feedBehaviorContract={feedBehaviorContract}
    />
  );
}

/**
 * Implements the normalized post card behavior once required data is present.
 *
 * This component wires adapter config, post interaction contracts, media route
 * behavior, inline media fallback, profile resolution, reply modal state, and
 * card accessibility into one renderer shared by news and opinions.
 *
 * @param {object} props Normalized feed card props.
 * @returns {import("react").ReactElement} Feed card article.
 */
function BasePostCard({
  item,
  feedItem,
  config,
  onOpenProfile,
  onReportToForum,
  canModerateForumContent,
  className,
  onEditNews,
  feedBehaviorContract,
}) {
  const styles = config.styles;
  const itemType = config.type ?? "news";
  const reactionPostId = feedItem?.id ?? item?.id ?? item?._id;
  const { t } = useI18n();

  validatePostStylesContract(styles, itemType)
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
          defaultAlt: page.mediaAlt ?? "Content related to the post",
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
          defaultAlt: page.mediaAlt ?? "Content related to the post",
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
const contextOpenProfile = useFeedProfileAction();
  const mediaViewer = useFeedItemMediaViewer(aggregatedViewerMediaItems, item?.id);
  const [isReplyModalOpen, setIsReplyModalOpen] = useState(false);
  const [replyModalInitialMode, setReplyModalInitialMode] = useState("comments");
  const defaultSelectHandler =
    itemType === ITEM_TYPE.opinion ? openOpinionDetail : openNewsDetail;
  const handlePrimarySelect =
    typeof defaultSelectHandler === "function" ? defaultSelectHandler : null;
  const hasContractDetailHandler = typeof feedBehaviorContract?.onOpenDetail === "function";
  const isInteractive = hasContractDetailHandler || typeof handlePrimarySelect === "function";
  const behaviorContract = useMemo(
    () =>
      createPostBehaviorContract({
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
      }),
    [
      config.onOpenProfile,
      contextOpenProfile,
      feedBehaviorContract,
      handlePrimarySelect,
      isInteractive,
      itemType,
      onOpenProfile,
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
    const interaction = resolvePostInteraction({
      action: POST_INTERACTION_ACTION.card,
      entity: item,
      contract: behaviorContract,
      capabilities: { canOpenDetail: isInteractive },
    });

    if (interaction.type !== POST_INTERACTION_RESULT.openDetail) {
      return;
    }

    interaction.contract.onOpenDetail?.(item, context);
  };

  const handleClick = () => {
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
    const resolvedUser = getUserByHandle(profileSource?.handle, profileSource);
    const sourceUserId =
      profileSource?.userId ??
      profileSource?.authorId ??
      profileSource?._id ??
      item?.authorId ??
      item?.createdBy?._id ??
      null;
    const profileForNavigation = resolvedUser
      ? {
          ...resolvedUser,
          ...(sourceUserId ? { userId: sourceUserId } : {}),
        }
      : profileSource;
    const interaction = resolvePostInteraction({
      action: POST_INTERACTION_ACTION.profile,
      entity: item,
      profile: profileForNavigation,
      contract: behaviorContract,
      capabilities: {
        canOpenProfile: Boolean(onOpenProfile ?? config.onOpenProfile ?? contextOpenProfile),
      },
    });

    if (interaction.type !== POST_INTERACTION_RESULT.openProfile) {
      return;
    }

    if (hasEventShape) {
      interaction.contract.onOpenProfile(eventOrProfile, profileForNavigation);
      return;
    }

    interaction.contract.onOpenProfile(profileForNavigation);
  };

  const handleMediaClick = (event, index = 0) => {
    event?.stopPropagation();

    const selectedMediaItem = aggregatedViewerMediaItems[index] ?? normalizedMediaItems[index] ?? null;
    const canOpenMediaRoute = typeof openFeedDetail === "function";
    const mediaInteraction = resolvePostInteraction({
      action: POST_INTERACTION_ACTION.media,
      entity: item,
      media: selectedMediaItem,
      contract: behaviorContract,
      capabilities: { canOpenMedia: canOpenMediaRoute },
    });

    if (
      mediaInteraction.type === POST_INTERACTION_RESULT.openMedia &&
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

  const handleOpenReplyModal = (mode = "comments") => {
    setReplyModalInitialMode(mode === "contribution" ? "contribution" : "comments");
    setIsReplyModalOpen(true);
  };

  const handleOpenCommunityContribution = () => {
    executeDetailOpen({ conversationMode: "contribution" });
  };

  const handleMediaPlaybackStateChange = (mediaId, payload = {}) => {
    mediaViewer.updateMediaPlaybackState(mediaId, payload);
  };

  const handleCloseReplyModal = () => {
    setIsReplyModalOpen(false);
  };

  const handleVoteFeedItem = ({ value }) =>
    votePost({
      entity: item,
      entityType: itemType,
      postId: reactionPostId,
      value,
    });

  const handleDeleteFeedItemVote = () =>
    deletePostVote({
      entity: item,
      entityType: itemType,
      postId: reactionPostId,
    });

  const handleRepostFeedItem = () =>
    repostPost({
      entity: item,
      entityType: itemType,
      postId: reactionPostId,
    });

  const mappedItem = config.mapToActionsItem?.(item, feedItem) ?? item;
  const header = config.buildHeader?.({ item, feedItem }) ?? {};
  const bodyText = config.getBodyText?.({ item, feedItem }) ?? feedItem.text;
  const detailPanelProps = config.buildDetailPanelProps?.(item) ?? {};

  // pageCount is a generic feed concept, shared by news and opinion (see
  // feed_mapper.py _prepare_feed_pages) — computed and rendered once here
  // instead of duplicated per type adapter. pageCount = extra pages only;
  // the main page always adds 1 to the displayed total.
  const totalPages = typeof item?.pageCount === "number" ? item.pageCount + 1 : 1;
  const renderSecondaryWithPageCount = () => (
    <>
      {header.renderSecondary?.()}
      {styles.pageCountText ? (
        <span className={styles.pageCountText}>
          {t("feed.pagesCount", { count: totalPages }, `${totalPages} pages`)}
        </span>
      ) : null}
    </>
  );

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
          profileAriaLabel={`Open profile of ${header.displayName ?? ""}`.trim()}
          displayName={header.displayName}
          handle={header.handle}
          timeLabel={header.timeLabel}
          showTime={header.showTime ?? true}
          clickableAuthor
          renderAvatar={() => config.renderAvatar?.({ item, feedItem })}
          renderSecondary={renderSecondaryWithPageCount}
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
        handleContributionShortcut={handleOpenReplyModal}
        mediaPlaybackState={mediaViewer.mediaPlaybackState}
        onMediaPlaybackStateChange={handleMediaPlaybackStateChange}
        onOpenCommunityContribution={handleOpenCommunityContribution}
        onEditNews={onEditNews}
        onVoteFeedItem={handleVoteFeedItem}
        onDeleteFeedItemVote={handleDeleteFeedItemVote}
        onRepostFeedItem={handleRepostFeedItem}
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
        allowContribution
        initialMode={replyModalInitialMode}
        onOpenProfile={handleOpenProfile}
      />
    </article>
  );
}

export { ITEM_TYPE as FEED_ITEM_TYPE };
