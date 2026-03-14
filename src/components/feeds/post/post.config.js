import { formatPostRelativeTimeLabel } from "../../../shared/utils/date";
import { getReputationState } from "../../../shared/utils/reputation";
import PostDetailPanel from "./PostDetailPanel";
import PostStatusLabel from "../shared/PostStatusLabel";
import TagChip from "../../uiUtils/TagChip";
import styles from "../feedCard/FeedItemCard.module.css";
import { normalizeMediaCollection } from "../shared/media/normalizeMediaItem";

export function buildPostFeedItem(post = {}) {
  const rootMediaItems = normalizeMediaCollection(post.media, {
    idFactory: (_, index) =>
      index === 0
        ? `${post.id ?? "post"}-media-main`
        : `${post.id ?? "post"}-media-${index}`,
    defaultAlt: "Contenido adjunto",
  });
  const attachmentMediaItems = normalizeMediaCollection(post.attachments?.media ?? [], {
    idFactory: (_, index) => `${post.id ?? "post"}-attachment-${index}`,
    defaultAlt: "Contenido adjunto",
  });

  return {
    id: post.id,
    author: {
      displayName: post.displayName,
      handle: post.handle,
      initials: post.initials,
      avatarUrl: post.avatarUrl ?? post.avatar,
      avatarColor: post.avatarColor,
    },
    createdAt: post.postedAt,
    text: post.text,
    media: [...rootMediaItems, ...attachmentMediaItems],
    links: post.attachments?.links ?? [],
    poll: null,
    metaBadges: [],
    actionsData: post.stats ?? {},
    raw: post,
  };
}

const postCardConfig = {
  type: "post",
  styles: {
    card: styles.card,
    cardInteractive: styles.cardInteractive,
    menuWrapper: styles.menuWrapper,
    body: styles.body,
    bodyText: styles.bodyText,
    actionsRow: styles.actionsRow,
    headerClasses: {
      container: styles.headerContainer,
      avatarButton: styles.avatarButton,
      metaWrapper: styles.headerMetaWrapper,
      primaryRow: styles.headerPrimaryRow,
      secondaryRow: styles.headerSecondaryRow,
      displayName: styles.displayName,
      handle: styles.handle,
      time: styles.time,
      authorButton: styles.authorButton,
      forumRoleBadge: styles.forumRoleBadge,
    },
    mediaClasses: {
      container: styles.media,
      containerGrid: styles.mediaGridContainer,
      singleMedia: `${styles.mediaButton} ${styles.singleMedia}`.trim(),
      mediaGrid: styles.mediaGrid,
      mediaGridItem: styles.mediaGridItem,
      mediaGridButton: `${styles.mediaButton} ${styles.mediaGridButton}`.trim(),
      mediaGridCountClass: (count) => styles[`mediaGridCount${count}`],
    },
    linkClasses: {
      list: styles.linkPreviewList,
      card: styles.linkPreviewCard,
      media: styles.linkPreviewMedia,
      content: styles.linkPreviewContent,
      domain: styles.linkPreviewDomain,
      title: styles.linkPreviewTitle,
    },
  },
  buildHeader: ({ item, feedItem }) => {
    const relativeTimeLabel = formatPostRelativeTimeLabel(feedItem.createdAt);
    const reputationState = getReputationState(item);
    const totalPages = Array.isArray(item?.pages) ? item.pages.length + 1 : 1;

    return {
      displayName: feedItem.author?.displayName,
      handle: feedItem.author?.handle,
      forumRole: item?.authorForumRole ?? null,
      timeLabel: relativeTimeLabel,
      renderPrimaryExtra: () => (item?.tone ? <TagChip label={item.tone} variant="static" /> : null),
      renderSecondary: () => (
        <>
          <PostStatusLabel status={reputationState?.status} label={reputationState?.label} icon={reputationState?.icon} />
          {totalPages > 1 ? <span className={styles.secondaryMetaText}>{totalPages} páginas</span> : null}
        </>
      ),
    };
  },
  renderAvatar: ({ feedItem }) => {
    if (feedItem.author?.avatarUrl) {
      return (
        <span className={styles.avatar}>
          <img className={styles.avatarImage} src={feedItem.author.avatarUrl} alt={feedItem.author.displayName ?? ""} loading="lazy" />
        </span>
      );
    }

    return (
      <span className={styles.avatar} style={{ backgroundColor: feedItem.author?.avatarColor ?? "#2563eb" }}>
        <span className={styles.avatarInitials}>{feedItem.author?.initials}</span>
      </span>
    );
  },
  mapToActionsItem: (item) => item,
  DetailPanelComponent: PostDetailPanel,
  buildDetailPanelProps: (post) => ({ post }),
  mapItemToPost: (item) => item,
  getPanelProps: () => ({
    entityType: "news",
    title: "Noticia",
    backButtonAriaLabel: "Volver a la vista anterior",
    contentComponentProps: {
      showActions: true,
    },
    replyModalProps: {
      initialMode: "discursion",
    },
  }),
};

export default postCardConfig;
