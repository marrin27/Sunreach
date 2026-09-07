import { formatNewsRelativeTimeLabel } from "@/utils/date";
import NewsDetailPanel from "./NewsDetailPanel";
import NewsReputationBadge from "./NewsReputationBadge";
import TagChip from "../../uiUtils/TagChip";
import styles from "../feedCard/FeedItemCard.module.css";
import { normalizeMediaCollection } from "../shared/media/normalizeMediaItem";
import { renderFeedAvatar } from "../shared/avatar/renderFeedAvatar";
import { getReputationState } from "./reputationState";
import { resolveNewsedAt } from "@/contracts/dateContract";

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
      avatarUrl: news.avatarUrl ?? news.avatar,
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
  },
    buildHeader: ({ item, feedItem }) => {
    const relativeTimeLabel = formatNewsRelativeTimeLabel(feedItem.newsedAt);
    // pageCount = number of EXTRA pages (never includes the main page, see feed_mapper.py)
    // the total displayed count always adds 1 for the main page.
    const totalPages = typeof item?.pageCount === "number" ? item.pageCount + 1 : 1;
    const reputationState = getReputationState(item, { t });

    return {
      displayName: feedItem.author?.displayName,
      handle: feedItem.author?.handle,
      forumRole: item?.authorForumRole ?? null,
      timeLabel: relativeTimeLabel,
      renderPrimaryExtra: () => (item?.tone ? <TagChip label={item.tone} variant="static" /> : null),
      renderSecondary: () => (
        <>
          <NewsReputationBadge news={item} t={t} state={reputationState} />
          {reputationState.updatedLabel ? <span className={styles.secondaryMetaText}>{reputationState.updatedLabel}</span> : null}
          {totalPages > 1 ? <span className={styles.secondaryMetaText}>{tx("feed.pagesCount", { count: totalPages }, `${totalPages} pages`)}</span> : null}
        </>
      ),
    };
  },
  renderAvatar: ({ feedItem }) => {
    return renderFeedAvatar({
      avatarUrl: feedItem.author?.avatarUrl,
      displayName: feedItem.author?.displayName,
      handle: feedItem.author?.handle,
      avatarClassName: styles.avatar,
      avatarImageClassName: styles.avatarImage,
      avatarInitialsClassName: styles.avatarInitials,
    });
  },

  mapToActionsItem: (item) => item,
  DetailPanelComponent: NewsDetailPanel,
  buildDetailPanelProps: (news) => ({ news }),
  mapItemToNews: (item) => item,
    getPanelProps: () => ({
      entityType: "news",
      title: tx("feed.newsTitle", {}, "Noticia"),
      backButtonAriaLabel: tx("aria.backButton", {}, "Back to previous view"),
    contentComponentProps: {
      showActions: true,
    },
    replyModalProps: {
      initialMode: "contribution",
    },
    }),
  };
}

