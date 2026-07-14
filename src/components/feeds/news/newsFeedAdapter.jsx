import { formatNewsRelativeTimeLabel } from "../../../utils/date";
import { getReputationState } from "./reputationState";
import NewsDetailPanel from "./NewsDetailPanel";
import NewsStatusLabel from "../shared/NewsStatusLabel";
import TagChip from "../../uiUtils/TagChip";
import styles from "../feedCard/FeedItemCard.module.css";
import { normalizeMediaCollection } from "../shared/media/normalizeMediaItem";
import { resolveNewsedAt } from "../../../repositories/shared/dateContract";

/**
 * Converts a domain news entity into the normalized feed-card item shape.
 *
 * The card renderer consumes a shared feed item contract across news and
 * opinions, so this adapter flattens author, media, links, stats, and canonical
 * `newsedAt` data without mutating the source entity.
 *
 * @param {object} [news={}] Domain news entity.
 * @returns {object} Feed-card data derived from the news entity.
 */
export function buildNewsFeedItem(news = {}) {
  const rootMediaItems = normalizeMediaCollection(news.media, {
    idFactory: (_, index) =>
      index === 0
        ? `${news.id ?? "news"}-media-main`
        : `${news.id ?? "news"}-media-${index}`,
    defaultAlt: "Contenido adjunto",
  });
  const attachmentMediaItems = normalizeMediaCollection(news.attachments?.media ?? [], {
    idFactory: (_, index) => `${news.id ?? "news"}-attachment-${index}`,
    defaultAlt: "Contenido adjunto",
  });

  return {
    id: news.id,
    author: {
      displayName: news.displayName,
      handle: news.handle,
      initials: news.initials,
      avatarUrl: news.avatarUrl ?? news.avatar,
      avatarColor: news.avatarColor,
    },
    newsedAt: resolveNewsedAt(news),
    text: news.text,
    media: [...rootMediaItems, ...attachmentMediaItems],
    links: news.attachments?.links ?? [],
    poll: null,
    metaBadges: [],
    actionsData: news.stats ?? {},
    raw: news,
  };
}

/**
 * Builds the configuration object used by the generic feed card for news.
 *
 * The config supplies styles, header rendering, avatar rendering, detail panel
 * integration, and action mappings while keeping `FeedItemCard` independent
 * from news-specific presentation details.
 *
 * @param {Function} t Translation function.
 * @returns {object} Feed card configuration for news entities.
 */
export function createNewsCardConfig(t) {
  const tx = (key, params, fallback) => (typeof t === "function" ? t(key, params, fallback) : fallback);
  return {
    type: "news",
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
    const relativeTimeLabel = formatNewsRelativeTimeLabel(feedItem.newsedAt);
    const reputationState = getReputationState(item, { t });
    const totalPages = Array.isArray(item?.pages) ? item.pages.length + 1 : 1;

    return {
      displayName: feedItem.author?.displayName,
      handle: feedItem.author?.handle,
      forumRole: item?.authorForumRole ?? null,
      timeLabel: relativeTimeLabel,
      renderPrimaryExtra: () => (item?.tone ? <TagChip label={item.tone} variant="static" /> : null),
      renderSecondary: () => (
        <>
          <NewsStatusLabel status={reputationState?.status} label={reputationState?.label} icon={reputationState?.icon} />
          {totalPages > 1 ? <span className={styles.secondaryMetaText}>{tx("feed.pagesCount", { count: totalPages }, `${totalPages} páginas`)}</span> : null}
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
  DetailPanelComponent: NewsDetailPanel,
  buildDetailPanelProps: (news) => ({ news }),
  mapItemToNews: (item) => item,
    getPanelProps: () => ({
      entityType: "news",
      title: tx("feed.newsTitle", {}, "Noticia"),
      backButtonAriaLabel: tx("aria.backButton", {}, "Volver a la vista anterior"),
    contentComponentProps: {
      showActions: true,
    },
    replyModalProps: {
      initialMode: "discursion",
    },
    }),
  };
}

