import { formatNewsRelativeTimeLabel } from "@/utils/date";
import NewsDetailPanel from "./NewsDetailPanel";
import NewsReputationBadge from "./NewsReputationBadge";
import TagChip from "../../uiUtils/TagChip";
import { secondaryMetaClasses } from "../postPage/styles/postStyleContract";
import { POST_PAGE_VARIANT, resolvePostPageStyles } from "../postPage/styles/postPageStyles";
import { normalizeMediaCollection, applyPostEntityMediaContract } from "../postPage/media/normalizeMediaItem";
import { renderPostAvatar } from "../postPage/avatar/renderPostAvatar";
import { NEGATIVE_NEWS_REPUTATION_STATUSES } from "@/features/posts/entities/news/reputationStatus";
import { getReputationState } from "./reputationState";
import { resolvePublishedAt } from "@/contracts/dateResolution";

/**
 * Converts a domain news entity into the normalized post-card item shape.
 *
 * The card renderer consumes a shared post item contract across news and
 * opinions, so this adapter flattens author, media, links, stats, and canonical
 * `publishedAt` data without mutating the source entity.
 *
 * Media is normalized through the shared post-detail media contract so the
 * card grid and the detail panel read the same primary/attachment split.
 *
 * @param {object} [news={}] Domain news entity.
 * @returns {object} Post-card data derived from the news entity.
 */
export function buildNewsPostItem(news = {}) {
  const normalized = applyPostEntityMediaContract(news);
  const rootMediaItems = normalizeMediaCollection(normalized.media, {
    idFactory: (_, index) =>
      index === 0
        ? `${news.id ?? "news"}-media-main`
        : `${news.id ?? "news"}-media-${index}`,
    defaultAlt: "Contenido adjunto",
  });
  const attachmentMediaItems = normalizeMediaCollection(normalized.attachments?.media ?? [], {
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
    publishedAt: resolvePublishedAt(news),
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
 * Shared card class contract for every post adapter.
 */
const CARD_STYLES = resolvePostPageStyles(POST_PAGE_VARIANT.CARD);

/**
 * Builds the configuration object used by the generic post card for news.
 *
 * The config supplies styles, header rendering, avatar rendering, detail panel
 * integration, and action mappings while keeping `PostCard` independent
 * from news-specific presentation details.
 *
 * @param {Function} t Translation function.
 * @returns {object} Post card configuration for news entities.
 */
export function createNewsCardConfig(t) {
  const tx = (key, params, fallback) => (typeof t === "function" ? t(key, params, fallback) : fallback);
  return {
    type: "news",
    styles: CARD_STYLES,
    buildHeader: ({ item, postItem }) => {
    const relativeTimeLabel = formatNewsRelativeTimeLabel(postItem.publishedAt);
    const reputationState = getReputationState(item, { t });

    return {
      displayName: postItem.author?.displayName,
      handle: postItem.author?.handle,
      forumRole: item?.authorForumRole ?? null,
      timeLabel: relativeTimeLabel,
      renderPrimaryExtra: () => (item?.tone ? <TagChip label={item.tone} variant="static" /> : null),
      renderSecondary: () => (
        <span className={secondaryMetaClasses.statusGroup}>
          <NewsReputationBadge news={item} t={t} state={reputationState} />
          {reputationState.updatedLabel ? <span className={secondaryMetaClasses.updated}>{reputationState.updatedLabel}</span> : null}
        </span>
      ),
    };
  },
  renderAvatar: ({ postItem }) => {
    return renderPostAvatar({
      avatarUrl: postItem.author?.avatarUrl,
      displayName: postItem.author?.displayName,
      handle: postItem.author?.handle,
      ...CARD_STYLES.avatarClasses,
    });
  },

  mapToActionsItem: (item) => item,
  DetailPanelComponent: NewsDetailPanel,
  buildDetailPanelProps: (news) => ({ news }),
  mapItemToNews: (item) => item,
  // Community-note visibility is news-domain policy: the shared note
  // part stays entity-agnostic and receives the state to check.
  buildCommunityNoteProps: ({ item }) => ({
    reputationState: getReputationState(item),
    negativeStatuses: NEGATIVE_NEWS_REPUTATION_STATUSES,
  }),
    getPanelProps: () => ({
      entityType: "news",
      title: tx("post.newsTitle", {}, "Noticia"),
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

