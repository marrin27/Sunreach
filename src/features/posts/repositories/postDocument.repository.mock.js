import postsCollection from "@collections/posts.json";
import forumsCollection from "@collections/forums.json";
import { normalizeNewsShape, normalizeNewsStats } from "@/contracts/normalizers";
import { canonicalUsersById, canonicalUsersByHandle, getUserIdentity } from "@/dataSource/canonicalUsers";
import { computeFeedStatsFields } from "@/dataSource/postStatsFields";
import { toArray } from "@/dataSource/collectionUtils";
import { buildNewsReputation } from "../entities/news/normalizers";
import { getFeedRouteParts, normalizeFeedType, normalizeRouteScope } from "../model/postRouteParams";

const forumsById = new Map(forumsCollection.map((forum) => [forum._id, forum]));
const forumsBySlug = new Map(forumsCollection.map((forum) => [forum.routeSlug, forum]));

function normalizeStats(stats = {}) {
  return normalizeNewsStats(computeFeedStatsFields(stats));
}

function getForum(post = {}) {
  return post.container?.type === "forum" ? forumsById.get(post.container.id) ?? null : null;
}

function normalizePage(page = {}, post = {}) {
  const identity = getUserIdentity(post.authorId);
  const normalizedPage = {
    ...page,
    id: page._id ?? "",
    _id: page._id,
    ...identity,
    authorId: post.authorId ?? "",
    text: page.text ?? "",
    newsedAt: page.publishedAt ?? page.createdAt ?? null,
    publishedAt: page.publishedAt ?? page.createdAt ?? null,
    media: page.attachments?.media?.[0]?.url ?? null,
    stats: normalizeStats(post.stats),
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
    postsCollection.find(
      (post) =>
        post.type === normalizedFeedType &&
        post.publicId === normalizedPublicId &&
        post.container?.type === (normalizedScope === "u" ? "user" : "forum") &&
        post.container?.id === owner._id
    ) ?? null
  );
}

export function findFeedByIdOrPublicId(type, idOrPublicId) {
  const normalizedFeedType = normalizeFeedType(type);
  const normalizedId = String(idOrPublicId ?? "").trim();
  if (!normalizedFeedType || !normalizedId) return null;

  return (
    postsCollection.find(
      (post) =>
        post.type === normalizedFeedType &&
        (post._id === normalizedId || post.publicId === normalizedId)
    ) ?? null
  );
}

export function adaptFeedDocumentToUiEntity(post = {}) {
  const identity = getUserIdentity(post.authorId);
  const author = canonicalUsersById.get(post.authorId) ?? null;
  const forum = getForum(post);
  const base = {
    ...post,
    id: post.publicId ?? post._id,
    _id: post._id,
    publicId: post.publicId,
    type: post.type,
    ...identity,
    authorId: post.authorId,
    createdBy: author
      ? {
          ...author,
          id: author._id,
          userId: author._id,
        }
      : null,
    newsedAt: post.publishedAt,
    publishedAt: post.publishedAt,
    text: post.text ?? "",
    stats: normalizeStats(post.stats),
    attachments: {
      links: toArray(post.attachments?.links),
      media: toArray(post.attachments?.media),
    },
    media: post.attachments?.media?.[0]?.url ?? null,
    links: toArray(post.attachments?.links),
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

  if (post.type === "opinion") {
    return {
      ...base,
      status: post.status === "published" ? "active" : "inactive",
      context: post.opinionData?.context ?? post.text ?? "",
      format: post.opinionData?.format ?? "default",
      poll: post.opinionData?.poll ?? null,
      amaQuestions: toArray(post.opinionData?.amaQuestions),
      participantCount: Number(post.opinionData?.participantCount ?? 0),
      pages: toArray(post.opinionData?.pages).map((page) => normalizePage(page, post)),
    };
  }

  const normalizedNews = normalizeNewsShape({
    ...base,
    tone: post.newsData?.tone ?? "",
    pages: toArray(post.newsData?.pages).map((page) => normalizePage(page, post)),
  });
  return { ...normalizedNews, reputation: buildNewsReputation(normalizedNews) };
}

export function resolveFeedRouteEntity(routeParams = {}) {
  const post = findFeedByRoute(routeParams);
  if (!post) return null;

  return {
    post,
    entity: adaptFeedDocumentToUiEntity(post),
    entityType: post.type,
  };
}

export function listFeedDocuments() {
  return postsCollection;
}

export const adaptPostDocumentToUiEntity = adaptFeedDocumentToUiEntity;
export const findPostByIdOrPublicId = findFeedByIdOrPublicId;
export const findPostByRoute = findFeedByRoute;
export const listPostDocuments = listFeedDocuments;
export const resolvePostRouteEntity = resolveFeedRouteEntity;

export { getFeedRouteParts, normalizeFeedType, normalizeRouteScope };
