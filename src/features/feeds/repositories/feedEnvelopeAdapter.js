import { normalizeNewsShape } from "@/repositories/shared/normalizers";

function toObject(value) {
  return value && typeof value === "object" && !Array.isArray(value) ? value : {};
}

function normalizeFeedForum(forum = null) {
  const safeForum = toObject(forum);
  if (!Object.keys(safeForum).length) {
    return null;
  }

  return {
    ...safeForum,
    id: String(safeForum.id ?? safeForum._id ?? ""),
    title: safeForum.title ?? "",
    routeSlug: safeForum.routeSlug ?? "",
    bannerUrl: safeForum.bannerUrl ?? null,
    bannerAlt: safeForum.bannerAlt ?? "",
  };
}

function normalizeFeedAuthor(author = null) {
  const safeAuthor = toObject(author);
  if (!Object.keys(safeAuthor).length) {
    return null;
  }

  return {
    ...safeAuthor,
    id: String(safeAuthor.id ?? safeAuthor._id ?? ""),
    displayName: safeAuthor.displayName ?? "",
    handle: safeAuthor.handle ?? "",
    initials: safeAuthor.initials ?? "",
    avatarUrl: safeAuthor.avatarUrl ?? null,
    avatarColor: safeAuthor.avatarColor ?? null,
    isVerified: safeAuthor.isVerified ?? false,
  };
}

function normalizeFeedStats(stats = {}) {
  const safeStats = toObject(stats);
  return {
    ...safeStats,
    replies: Number(safeStats.replies ?? safeStats.comments ?? 0),
    retweets: Number(safeStats.retweets ?? safeStats.reposts ?? 0),
    likes: Number(safeStats.likes ?? 0),
    dislikes: Number(safeStats.dislikes ?? 0),
    views: Number(safeStats.views ?? 0),
  };
}

/**
 * Adapts a backend feed envelope item to the current news UI contract.
 *
 * @param {Object} item Feed item returned by a backend feed-like endpoint.
 * @returns {Object} Normalized news entity.
 */
export function adaptFeedEnvelopeItemToNews(item = {}) {
  const entity = toObject(item?.entity);
  const author = normalizeFeedAuthor(item?.author);
  const publishedAt = entity.publishedAt ?? item.publishedAt ?? entity.newsedAt ?? item.newsedAt ?? null;
  const entityId = String(entity.id ?? entity._id ?? item.entityId ?? "");
  const publicId = String(entity.publicId ?? item.publicId ?? "");

  return normalizeNewsShape({
    ...entity,
    id: publicId || entityId,
    _id: entity._id ?? item.entityId,
    entityId,
    publicId,
    type: entity.type ?? item.entityType ?? "news",
    newsedAt: publishedAt,
    publishedAt,
    displayName: entity.displayName ?? author?.displayName ?? "",
    handle: entity.handle ?? author?.handle ?? "",
    initials: entity.initials ?? author?.initials ?? "",
    avatarUrl: entity.avatarUrl ?? author?.avatarUrl ?? null,
    avatarColor: entity.avatarColor ?? author?.avatarColor ?? null,
    isVerified: entity.isVerified ?? author?.isVerified ?? false,
    authorId: entity.authorId ?? author?.id ?? "",
    createdBy: entity.createdBy ?? author,
    tone: entity.tone ?? entity.newsData?.tone ?? "",
    pages: Array.isArray(entity.pages)
      ? entity.pages
      : Array.isArray(entity.newsData?.pages)
        ? entity.newsData.pages
        : Array.isArray(entity.opinionData?.pages)
          ? entity.opinionData.pages
          : [],
    stats: normalizeFeedStats(entity.stats),
    forum: normalizeFeedForum(item.forum ?? entity.forum),
  });
}
