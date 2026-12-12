import { useMemo, useState } from "react";

import { usePostInteraction } from "@/components/posts/behavior/contexts/PostInteractionContext";
import { usePostProfileAction } from "@/components/posts/contexts/PostProfileContext";
import {
  deletePostVote,
  repostPost,
  votePost,
} from "@/features/posts/repositories";
import { getUserByIdOrHandle } from "@/features/user/repositories/selectors";
import { getCurrentUser } from "@/features/user/repositories";
import { PostMediaViewer } from "../media/PostMediaViewer";
import PostPage from "../postPage/PostPage";
import PostItemActions from "../actions/PostItemActionsBar";
import { buildPostItemActions } from "../actions/actionsFactory";
import PostItemSecondaryMenu from "../postPage/parts/PostItemSecondaryMenu/PostItemSecondaryMenu";
import ReplyModal from "../replyModal/ReplyModal";
import { usePostItemMediaViewer } from "./hooks/usePostItemMediaViewer";
import {
  normalizeMediaCollection,
  normalizeMediaItem,
  applyPostEntityMediaContract,
} from "../postPage/media/normalizeMediaItem";
import { resolvePageMeta } from "../postPage/pageMeta";
import {
  POST_INTERACTION_ACTION,
  POST_INTERACTION_RESULT,
  resolvePostInteraction,
} from "../behavior/PostInteractionRouter";
import { createPostBehaviorContract } from "../behavior/PostBehaviorContract";
import { useI18n } from "@/i18n/I18nContext";

const ITEM_TYPE = {
  news: "news",
  opinion: "opinion",
};
/**
 * Public guard for rendering a generic post card.
 *
 * The wrapper prevents partially hydrated data from reaching the hook-heavy
 * implementation below, keeping hook order stable while allowing callers to
 * skip incomplete post entities.
 *
 * @param {object} props
 * @param {object|null} props.item Domain post entity.
 * @param {object|null} props.postItem Normalized post-card entity.
 * @param {object|null} props.config Adapter config for the entity type.
 * @param {Function} props.onOpenProfile Profile open callback.
 * @param {Function} props.onReportToForum Forum report callback.
 * @param {boolean} [props.canModerateForumContent=false] Whether moderation
 * actions should be shown.
 * @param {string} [props.className=""] Extra class name for the card root.
 * @param {Function} props.onEditNews Edit callback.
 * @param {object|null} [props.postBehaviorContract=null] Compatibility behavior
 * contract overriding default post interactions.
 * @param {boolean} [props.showMenu=true] Whether to render the options menu.
 * Controlled by the parent so surfaces that embed a card can suppress it.
 * @returns {import("react").ReactElement|null} Post card or null.
 */
export default function PostCard({
  item,
  postItem,
  config,
  onOpenProfile,
  onReportToForum,
  canModerateForumContent = false,
  className = "",
  onEditNews,
  postBehaviorContract = null,
  showMenu = true,
}) {
  if (!item || !config || !postItem) {
    return null;
  }

  return (
    <PostCardContent
      item={item}
      postItem={postItem}
      config={config}
      onOpenProfile={onOpenProfile}
      onReportToForum={onReportToForum}
      canModerateForumContent={canModerateForumContent}
      className={className}
      onEditNews={onEditNews}
      postBehaviorContract={postBehaviorContract}
      showMenu={showMenu}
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
 * @param {object} props Normalized post card props.
 * @returns {import("react").ReactElement} Post card article.
 */
function PostCardContent({
  item,
  postItem,
  config,
  onOpenProfile,
  onReportToForum,
  canModerateForumContent,
  className,
  onEditNews,
  postBehaviorContract,
  showMenu,
}) {
  const styles = config.styles;
  const itemType = config.type ?? "news";
  const reactionPostId = postItem?.id ?? item?.id ?? item?._id;
  const { t } = useI18n();

  // Normalize through the shared post-detail media contract so the card grid
  // and the detail panel read the same primary/attachment split. The card
  // flattens that contract back into a grid for display; it never re-derives
  // page media on its own.
  const unifiedItem = useMemo(
    () => applyPostEntityMediaContract(item ?? {}),
    [item]
  );

  const mediaItems = useMemo(
    () => [
      ...(unifiedItem.media ? [unifiedItem.media] : []),
      ...(Array.isArray(unifiedItem.attachments?.media) ? unifiedItem.attachments.media : []),
    ],
    [unifiedItem]
  );
  const links = Array.isArray(postItem.links) ? postItem.links : [];
  const normalizedMediaItems = useMemo(
    () =>
      normalizeMediaCollection(mediaItems, {
        idFactory: (_, index) => `${postItem.id ?? itemType}-media-${index}`,
        defaultAlt: "Contenido adjunto",
      }),
    [postItem.id, mediaItems, itemType]
  );
  const aggregatedViewerMediaItems = useMemo(() => {
    const baseItems = normalizedMediaItems.map((mediaItem, index) => ({
      ...mediaItem,
      origin: itemType,
      pageId: null,
      pageIndex: null,
      localIndex: index,
    }));

    const pages = Array.isArray(unifiedItem?.pages) ? unifiedItem.pages : [];
    if (!pages.length) {
      return baseItems;
    }

    const pageItems = pages.flatMap((page, pageIndex) => {
      if (!page) return [];

      const pageMediaItems = [];
      let localIndex = 0;
      const pageIdentifier = page.id ?? `${item?.id ?? itemType}-page-${pageIndex}`;

      const pageRoot = page.media ? [page.media] : [];
      const pageAttachments = Array.isArray(page.attachments?.media)
        ? page.attachments.media
        : [];

      [...pageRoot, ...pageAttachments].forEach((pageMedia) => {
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
  }, [item?.id, unifiedItem?.pages, itemType, normalizedMediaItems]);

const { openPostDetail, openPostMedia } = usePostInteraction();
const contextOpenProfile = usePostProfileAction();
const mediaViewer = usePostItemMediaViewer(aggregatedViewerMediaItems, item?.id);
const [isReplyModalOpen, setIsReplyModalOpen] = useState(false);
const [replyModalInitialMode, setReplyModalInitialMode] = useState("comments");
const handlePrimarySelect = useMemo(
  () =>
    typeof openPostDetail === "function"
      ? (entity, options = {}) => openPostDetail({ entityType: itemType, entity, options })
      : null,
  [openPostDetail, itemType]
);
  const hasContractDetailHandler = typeof postBehaviorContract?.onOpenDetail === "function";
  const isInteractive = hasContractDetailHandler || typeof handlePrimarySelect === "function";
  const behaviorContract = useMemo(
    () =>
      createPostBehaviorContract({
        ...postBehaviorContract,
        entityType: postBehaviorContract?.entityType ?? itemType,
        onOpenDetail:
          postBehaviorContract?.onOpenDetail ??
          (handlePrimarySelect ? (entity, context = {}) => handlePrimarySelect(entity, context) : null),
        onOpenMedia:
          postBehaviorContract?.onOpenMedia ??
          (typeof openPostDetail === "function" && typeof openPostMedia === "function"
            ? (entity, media, context = {}) =>
                openPostMedia({
                  entityType: itemType,
                  entity,
                  options: {
                    ...context,
                    mediaId: media?.id,
                    mediaType: media?.type === "video" ? "video" : "photo",
                  },
                })
            : null),
        onOpenProfile: postBehaviorContract?.onOpenProfile ?? onOpenProfile ?? config.onOpenProfile ?? contextOpenProfile,
      }),
    [
      config.onOpenProfile,
      contextOpenProfile,
      postBehaviorContract,
      handlePrimarySelect,
      itemType,
      onOpenProfile,
      openPostDetail,
      openPostMedia,
    ]
  );

  const cardClassName = [
    styles.root,
    isInteractive ? styles.rootInteractive : "",
    className,
  ]
    .filter(Boolean)
    .join(" ");

  const executeDetailOpen = (context = {}) => {
    // Resolve capabilities at interaction time rather than trusting route
    // availability from presentation props. This keeps keyboard, click, and
    // adapter behavior on the same contract.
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
    // Keys pressed inside the reply modal (rendered in a portal) or on inner
    // controls bubble up here; only the card itself opens the detail.
    if (!isInteractive || event.target !== event.currentTarget) {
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
    const resolvedUser = getUserByIdOrHandle(
      profileSource?.authorId ?? profileSource?._id ?? item?.authorId,
      profileSource
    );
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
    const canOpenMediaRoute = typeof openPostDetail === "function";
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
      // Use the routed media contract when detail navigation is available.
      // Otherwise, the viewer remains a local fallback for isolated cards.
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

  const handleVotePostItem = ({ value }) =>
    votePost({
      entity: item,
      entityType: itemType,
      postId: reactionPostId,
      value,
    });

  const handleDeletePostItemVote = () =>
    deletePostVote({
      entity: item,
      entityType: itemType,
      postId: reactionPostId,
    });

  const handleRepostPostItem = () =>
    repostPost({
      entity: item,
      entityType: itemType,
      postId: reactionPostId,
    });

  const mappedItem = config.mapToActionsItem?.(item, postItem) ?? item;
  const header = config.buildHeader?.({ item, postItem }) ?? {};
  const bodyText = config.getBodyText?.({ item, postItem }) ?? postItem.text;
  const detailPanelProps = config.buildDetailPanelProps?.(item) ?? {};
  const authorHandle = (postItem?.author?.handle ?? item?.createdBy?.handle ?? item?.handle ?? "")
    .toString()
    .toLowerCase();
  const isCurrentUserItem =
    Boolean(authorHandle) && authorHandle === (getCurrentUser()?.handle ?? "").toLowerCase();

  // pageCount is a generic post concept, shared by news and opinion (see
  // post_mapper.py _prepare_post_pages). `resolvePageMeta` owns the "+1" rule
  // and the single-page suppression so this renderer and the detail rows can
  // never disagree about the total.
  const pageMeta = resolvePageMeta({ entity: item, t });
  const renderSecondaryWithPageCount = () => (
    <>
      {header.renderSecondary?.()}
      {styles.pageCountText && pageMeta.showTotalLabel ? (
        <span className={styles.pageCountText}>{pageMeta.totalLabel}</span>
      ) : null}
    </>
  );
  const actions = (
    <div className={styles.actionsRow}>
      <PostItemActions
        item={mappedItem}
        actionItems={buildPostItemActions(config.type ?? "news")}
        stats={mappedItem.stats}
        onReply={isInteractive ? () => handleOpenReplyModal("comments") : undefined}
        showContributionShortcut={isInteractive}
        onOpenContribution={isInteractive ? () => handleOpenReplyModal("contribution") : undefined}
        showEditShortcut={isInteractive && isCurrentUserItem}
        onEditNews={isInteractive ? onEditNews : undefined}
        onVotePostItem={handleVotePostItem}
        onDeletePostItemVote={handleDeletePostItemVote}
        onRepostPostItem={handleRepostPostItem}
      />
    </div>
  );

  return (
    <article
      className={cardClassName}
      onClick={handleClick}
      onKeyDown={handleKeyDown}
      role={isInteractive ? "button" : undefined}
      tabIndex={isInteractive ? 0 : undefined}
    >
      {showMenu ? (
        <div className={styles.menuWrapper}>
          <PostItemSecondaryMenu
            type={itemType}
            item={postItem.author}
            onReportToForum={onReportToForum ? () => onReportToForum(item) : null}
            canModerateForumContent={canModerateForumContent}
          />
        </div>
      ) : null}

<PostPage
        headerClasses={styles.headerClasses}
        headerRowClassName={styles.headerRow}
        identity={header}
        timeLabel={header.timeLabel}
        showTime={header.showTime ?? true}
        onOpenProfile={handleOpenProfile}
        renderAvatar={() => config.renderAvatar?.({ item, postItem })}
        renderSecondary={renderSecondaryWithPageCount}
        renderPrimaryExtra={header.renderPrimaryExtra}
        entity={item}
        bodyClassName={styles.body}
        bodyText={bodyText}
        bodyTextClassName={styles.bodyText}
        bodyExtra={config.renderBodyExtras?.({ item, postItem })}
        mediaItems={normalizedMediaItems}
        mediaClasses={styles.mediaClasses}
        onMediaSelect={handleMediaClick}
        mediaPlaybackState={mediaViewer.mediaPlaybackState}
        onMediaPlaybackStateChange={handleMediaPlaybackStateChange}
        imageAriaLabel={t("media.openImageLabel", {}, "Open enlarged image")}
        getMediaItemKey={(mediaItem, index) => mediaItem.id ?? `${postItem.id}-media-${index}`}
        links={links}
        hideLinkPreviewsWhenMedia
        onLinkClick={(event) => event?.stopPropagation?.()}
        communityNoteProps={{
          onClick: (event) => event.stopPropagation(),
          onOpenContribution: handleOpenCommunityContribution,
          ...(config.buildCommunityNoteProps?.({ item, postItem }) ?? {}),
        }}
        actions={actions}
      />

      {mediaViewer.isMediaViewerOpen && config.DetailPanelComponent ? (
        <PostMediaViewer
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

export { ITEM_TYPE as POST_ITEM_TYPE };
