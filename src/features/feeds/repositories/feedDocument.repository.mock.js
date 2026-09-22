import feedsCollection from "@collections/feeds.json";
import forumsCollection from "@collections/forums.json";
import { normalizeNewsShape, normalizeNewsStats } from "@/contracts/normalizers";
import { canonicalUsersById, canonicalUsersByHandle, getUserIdentity } from "@/dataSource/canonicalUsers";
import { computeFeedStatsFields } from "@/dataSource/feedStatsFields";
import { toArray } from "@/dataSource/collectionUtils";
import { buildNewsReputation } from "../entities/news/normalizers";
import { getFeedRouteParts, normalizeFeedType, normalizeRouteScope } from "../model/feedRouteParams";

const forumsById = new Map(forumsCollection.map((forum) => [forum._id, forum]));
const forumsBySlug = new Map(forumsCollection.map((forum) => [forum.routeSlug, forum]));

function normalizeStats(stats = {}) {
  return normalizeNewsStats(computeFeedStatsFields(stats));
}

function getForum(feed = {}) {
  return feed.container?.type === "forum" ? forumsById.get(feed.container.id) ?? null : null;
}

function normalizePage(page = {}, feed = {}) {
  const identity = getUserIdentity(feed.authorId);
  const normalizedPage = {
    ...page,
    id: page._id ?? "",
    _id: page._id,
    ...identity,
    authorId: feed.authorId ?? "",
    text: page.text ?? "",
    newsedAt: page.publishedAt ?? page.createdAt ?? null,
    publishedAt: page.publishedAt ?? page.createdAt ?? null,
    media: page.attachments?.media?.[0]?.url ?? null,
    stats: normalizeStats(feed.stats),
    attachments: {
      media: toArray(page.attachments?.media),
      links: toArray(page.attachments?.links),
    },
  };
  return { ...normalizedPage, reputation: buildNewsReputation(normalizedPage) };
}

export function findFeedByRoute({ scope, ownerSlug, feedType, publicId } = {}) {
  const normalizedScope = normalizeRouteScope(scope);
  const normalizedFeedType = normalizeFeedType(feedType);
  const normalizedOwnerSlug = String(ownerSlug ?? "").trim().toLowerCase();
  const normalizedPublicId = String(publicId ?? "").trim();

  if (!normalizedScope || !normalizedFeedType || !normalizedOwnerSlug || !normalizedPublicId) {
    return null;
  }

  const owner =
    normalizedScope === "u"
      ? canonicalUsersByHandle.get(normalizedOwnerSlug)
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
  const identity = getUserIdentity(feed.authorId);
  const author = canonicalUsersById.get(feed.authorId) ?? null;
  const forum = getForum(feed);
  const base = {
    ...feed,
    id: feed.publicId ?? feed._id,
    _id: feed._id,
    publicId: feed.publicId,
    type: feed.type,
    ...identity,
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
      links: toArray(feed.attachments?.links),
      media: toArray(feed.attachments?.media),
    },
    media: feed.attachments?.media?.[0]?.url ?? null,
    links: toArray(feed.attachments?.links),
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
      amaQuestions: toArray(feed.opinionData?.amaQuestions),
      participantCount: Number(feed.opinionData?.participantCount ?? 0),
      pages: toArray(feed.opinionData?.pages).map((page) => normalizePage(page, feed)),
    };
  }

  const normalizedNews = normalizeNewsShape({
    ...base,
    tone: feed.newsData?.tone ?? "",
    pages: toArray(feed.newsData?.pages).map((page) => normalizePage(page, feed)),
  });
  return { ...normalizedNews, reputation: buildNewsReputation(normalizedNews) };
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

export const adaptPostDocumentToUiEntity = adaptFeedDocumentToUiEntity;
export const findPostByIdOrPublicId = findFeedByIdOrPublicId;
export const findPostByRoute = findFeedByRoute;
export const listPostDocuments = listFeedDocuments;
export const resolvePostRouteEntity = resolveFeedRouteEntity;

export { getFeedRouteParts, normalizeFeedType, normalizeRouteScope };
