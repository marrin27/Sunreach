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

/**
 * Adapts a backend feed envelope item to the current news UI contract.
 *
 * @param {Object} item Feed item returned by a backend feed-like endpoint.
 * @returns {Object} Normalized news entity.
 */
export function adaptFeedEnvelopeItemToNews(item = {}) {
  const entity = toObject(item?.entity);
  const author = normalizeFeedAuthor(item?.author);

  return normalizeNewsShape({
    ...entity,
    id: String(entity.id ?? entity._id ?? item.entityId ?? ""),
    newsedAt: entity.newsedAt ?? item.newsedAt ?? null,
    displayName: entity.displayName ?? author?.displayName ?? "",
    handle: entity.handle ?? author?.handle ?? "",
    initials: entity.initials ?? author?.initials ?? "",
    avatarUrl: entity.avatarUrl ?? author?.avatarUrl ?? null,
    avatarColor: entity.avatarColor ?? author?.avatarColor ?? null,
    isVerified: entity.isVerified ?? author?.isVerified ?? false,
    authorId: entity.authorId ?? author?.id ?? "",
    createdBy: entity.createdBy ?? author,
    forum: normalizeFeedForum(item.forum ?? entity.forum),
  });
}

