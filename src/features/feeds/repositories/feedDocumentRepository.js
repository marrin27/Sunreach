import feedsCollection from "../../../../docs/mongodb-model/collections/feeds.json";
import profilesCollection from "../../../../docs/mongodb-model/collections/profiles.json";
import forumsCollection from "../../../../docs/mongodb-model/collections/forums.json";
import { normalizeNewsShape } from "@/repositories/shared/normalizers";

const FEED_TYPES = new Set(["news", "opinion"]);
const ROUTE_SCOPES = new Set(["u", "f"]);

const profilesById = new Map(profilesCollection.map((profile) => [profile._id, profile]));
const profilesByHandle = new Map(
  profilesCollection.map((profile) => [profile.handleNormalized, profile])
);
const forumsById = new Map(forumsCollection.map((forum) => [forum._id, forum]));
const forumsBySlug = new Map(forumsCollection.map((forum) => [forum.routeSlug, forum]));

function asArray(value) {
  return Array.isArray(value) ? value : [];
}

function normalizeStats(stats = {}) {
  return {
    replies: Number(stats.comments ?? 0),
    retweets: Number(stats.reposts ?? 0),
    likes: Number(stats.likes ?? 0),
    dislikes: Number(stats.dislikes ?? 0),
    views: Number(stats.views ?? 0),
  };
}

function getAuthor(feed = {}) {
  return profilesById.get(feed.authorId) ?? null;
}

function getForum(feed = {}) {
  return feed.container?.type === "forum" ? forumsById.get(feed.container.id) ?? null : null;
}

function normalizePage(page = {}, feed = {}) {
  return {
    ...page,
    id: page._id ?? "",
    _id: page._id,
    displayName: getAuthor(feed)?.displayName ?? "",
    handle: getAuthor(feed)?.handle ?? "",
    initials: getAuthor(feed)?.initials ?? "",
    avatarUrl: getAuthor(feed)?.avatarUrl ?? null,
    authorId: feed.authorId ?? "",
    text: page.text ?? "",
    newsedAt: page.publishedAt ?? page.createdAt ?? null,
    publishedAt: page.publishedAt ?? page.createdAt ?? null,
    media: page.attachments?.media?.[0]?.url ?? null,
    stats: normalizeStats(feed.stats),
    attachments: {
      media: asArray(page.attachments?.media),
      links: asArray(page.attachments?.links),
    },
  };
}

export function normalizeFeedType(value) {
  const feedType = String(value ?? "").trim().toLowerCase();
  return FEED_TYPES.has(feedType) ? feedType : null;
}

export function normalizeRouteScope(value) {
  const scope = String(value ?? "").trim().toLowerCase();
  return ROUTE_SCOPES.has(scope) ? scope : null;
}

export function getFeedOwnerSlug(feed = {}) {
  if (feed.container?.type === "user") {
    return profilesById.get(feed.container.id)?.handleNormalized ?? null;
  }

  if (feed.container?.type === "forum") {
    return forumsById.get(feed.container.id)?.routeSlug ?? null;
  }

  return null;
}

export function getFeedRouteScope(feed = {}) {
  if (feed.container?.type === "user") return "u";
  if (feed.container?.type === "forum") return "f";
  return null;
}

function normalizeUserOwnerSlug(value) {
  const slug = String(value ?? "").trim().replace(/^@+/, "").toLowerCase();
  return slug || null;
}

function resolveBackendEnvelopeRouteParts(feed = {}) {
  const publicId = String(feed.publicId ?? "").trim();
  const feedType = normalizeFeedType(feed.type ?? feed.entityType);
  if (!publicId || !feedType) {
    return null;
  }

  const forumSlug = String(feed.forum?.routeSlug ?? feed.forum?.routeId ?? "").trim();
  if (forumSlug) {
    return {
      scope: "f",
      ownerSlug: forumSlug,
      feedType,
      publicId,
    };
  }

  const ownerSlug = normalizeUserOwnerSlug(
    feed.createdBy?.handleNormalized ??
      feed.createdBy?.handle ??
      feed.author?.handleNormalized ??
      feed.author?.handle ??
      feed.handle
  );

  if (!ownerSlug) {
    return null;
  }

  return {
    scope: "u",
    ownerSlug,
    feedType,
    publicId,
  };
}

export function getFeedRouteParts(feed = {}) {
  const scope = getFeedRouteScope(feed);
  const ownerSlug = getFeedOwnerSlug(feed);
  const feedType = normalizeFeedType(feed.type);
  const publicId = String(feed.publicId ?? "").trim();

  if (!scope || !ownerSlug || !feedType || !publicId) {
    return resolveBackendEnvelopeRouteParts(feed);
  }

  return { scope, ownerSlug, feedType, publicId };
}

export function findFeedByRoute({ scope, ownerSlug, feedType, publicId } = {}) {
  const normalizedScope = normalizeRouteScope(scope);
  const normalizedFeedType = normalizeFeedType(feedType);
  const normalizedOwnerSlug = String(ownerSlug ?? "").trim();
  const normalizedPublicId = String(publicId ?? "").trim();

  if (!normalizedScope || !normalizedFeedType || !normalizedOwnerSlug || !normalizedPublicId) {
    return null;
  }

  const owner =
    normalizedScope === "u"
      ? profilesByHandle.get(normalizedOwnerSlug)
      : forumsBySlug.get(normalizedOwnerSlug);

  if (!owner) {
    return null;
  }

  return (
    feedsCollection.find(
      (feed) =>
        feed.type === normalizedFeedType &&
        feed.publicId === normalizedPublicId &&
        feed.container?.type === (normalizedScope === "u" ? "user" : "forum") &&
        feed.container?.id === owner._id
    ) ?? null
  );
}

export function findFeedByIdOrPublicId(type, idOrPublicId) {
  const normalizedFeedType = normalizeFeedType(type);
  const normalizedId = String(idOrPublicId ?? "").trim();
  if (!normalizedFeedType || !normalizedId) return null;

  return (
    feedsCollection.find(
      (feed) =>
        feed.type === normalizedFeedType &&
        (feed._id === normalizedId || feed.publicId === normalizedId)
    ) ?? null
  );
}

export function adaptFeedDocumentToUiEntity(feed = {}) {
  const author = getAuthor(feed);
  const forum = getForum(feed);
  const base = {
    ...feed,
    id: feed.publicId ?? feed._id,
    _id: feed._id,
    publicId: feed.publicId,
    type: feed.type,
    displayName: author?.displayName ?? "",
    handle: author?.handle ?? "",
    initials: author?.initials ?? "",
    avatarUrl: author?.avatarUrl ?? null,
    isVerified: author?.isVerified ?? false,
    authorId: feed.authorId,
    createdBy: author
      ? {
          ...author,
          id: author._id,
          userId: author._id,
        }
      : null,
    newsedAt: feed.publishedAt,
    publishedAt: feed.publishedAt,
    text: feed.text ?? "",
    stats: normalizeStats(feed.stats),
    attachments: {
      links: asArray(feed.attachments?.links),
      media: asArray(feed.attachments?.media),
    },
    media: feed.attachments?.media?.[0]?.url ?? null,
    links: asArray(feed.attachments?.links),
    forum: forum
      ? {
          id: forum._id,
          _id: forum._id,
          title: forum.title,
          routeId: forum.routeSlug,
          routeSlug: forum.routeSlug,
          bannerUrl: forum.bannerUrl,
          bannerAlt: forum.bannerAlt,
        }
      : null,
    forumId: forum?._id ?? null,
  };

  if (feed.type === "opinion") {
    return {
      ...base,
      status: feed.status === "published" ? "active" : "inactive",
      context: feed.opinionData?.context ?? feed.text ?? "",
      format: feed.opinionData?.format ?? "default",
      poll: feed.opinionData?.poll ?? null,
      amaQuestions: asArray(feed.opinionData?.amaQuestions),
      participantCount: Number(feed.opinionData?.participantCount ?? 0),
      pages: asArray(feed.opinionData?.pages).map((page) => normalizePage(page, feed)),
    };
  }

  return normalizeNewsShape({
    ...base,
    tone: feed.newsData?.tone ?? "",
    pages: asArray(feed.newsData?.pages).map((page) => normalizePage(page, feed)),
  });
}

export function resolveFeedRouteEntity(routeParams = {}) {
  const feed = findFeedByRoute(routeParams);
  if (!feed) return null;

  return {
    feed,
    entity: adaptFeedDocumentToUiEntity(feed),
    entityType: feed.type,
  };
}

export function listFeedDocuments() {
  return feedsCollection;
}
