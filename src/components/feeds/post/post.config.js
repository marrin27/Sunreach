import { formatPostRelativeTimeLabel } from "../../../shared/utils/date";
import PostDetailPanel from "./PostDetailPanel";
import styles from "../feedCard/FeedItemCard.module.css";

export function buildPostFeedItem(post = {}) {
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
    media: [post.media, ...(post.attachments?.media ?? [])].filter(Boolean),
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
    card: styles.postCard,
    cardInteractive: styles.postCardInteractive,
    menuWrapper: styles.postMenuWrapper,
    body: styles.postContent,
    bodyText: styles.postText,
    actionsRow: "",
    headerClasses: {
      container: styles.postHeader,
      avatarButton: styles.avatarButton,
      metaWrapper: styles.postMetaRow,
      primaryRow: styles.metaRowPrimary,
      secondaryRow: styles.metaRowSecondary,
      displayName: styles.displayName,
      handle: styles.handle,
      time: styles.time,
      authorButton: styles.authorButton,
      forumRoleBadge: styles.forumRoleBadge,
    },
    mediaClasses: {
      container: styles.postMedia,
      containerGrid: styles.postMediaGrid,
      singleMedia: `${styles.postMediaButton} ${styles.singleMedia}`.trim(),
      mediaGrid: styles.mediaGrid,
      mediaGridItem: styles.mediaGridItem,
      mediaGridButton: `${styles.postMediaButton} ${styles.mediaGridButton}`.trim(),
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
  buildHeader: ({ item, feedItem }) => ({
    displayName: feedItem.author?.displayName,
    handle: feedItem.author?.handle,
    forumRole: item?.authorForumRole ?? null,
    timeLabel: formatPostRelativeTimeLabel(feedItem.createdAt),
  }),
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
    title: "Noticia",
    backButtonAriaLabel: "Volver a la vista anterior",
    contentComponentProps: {
      showActions: true,
    },
  }),
};

export default postCardConfig;
