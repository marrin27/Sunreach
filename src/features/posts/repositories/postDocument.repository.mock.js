import postsCollection from "@collections/posts.json";
import forumsCollection from "@collections/forums.json";
import { normalizeNewsShape, normalizeNewsStats } from "@/contracts/normalizers";
import { canonicalUsersById, canonicalUsersByHandle, getUserIdentity } from "@/dataSource/canonicalUsers";
import { computePostStatsFields } from "@/dataSource/postStatsFields";
import { toArray } from "@/dataSource/collectionUtils";
import { buildNewsReputation } from "../entities/news/normalizers";
import { getPostRouteParts, normalizePostType, normalizeRouteScope } from "../model/postRouteParams";
import { isPublicPost } from "../model/postVisibility";
import { dbg, isPost404DebugEnabled } from "@/utils/debugPost404";

const forumsById = new Map(forumsCollection.map((forum) => [forum._id, forum]));
const forumsBySlug = new Map(forumsCollection.map((forum) => [forum.routeSlug, forum]));

const postsById = new Map(postsCollection.map((post) => [String(post._id), post]));
const postsByPublicId = new Map(postsCollection.map((post) => [String(post.publicId), post]));

function normalizeStats(stats = {}) {
  return normalizeNewsStats(computePostStatsFields(stats));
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
    publishedAt: page.publishedAt ?? null,
    updatedAt: page.updatedAt ?? null,
    media: page.attachments?.media?.[0]?.url ?? null,
    stats: normalizeStats(post.stats),
    attachments: {
      media: toArray(page.attachments?.media),
      links: toArray(page.attachments?.links),
    },
  };
  return { ...normalizedPage, reputation: buildNewsReputation(normalizedPage) };
}

export function findPostByRoute({ scope, ownerSlug, postType, publicId } = {}) {
  const normalizedScope = normalizeRouteScope(scope);
  const normalizedPostType = normalizePostType(postType);
  const normalizedOwnerSlug = String(ownerSlug ?? "").trim().toLowerCase();
  const normalizedPublicId = String(publicId ?? "").trim();

  if (!normalizedScope || !normalizedPostType || !normalizedOwnerSlug || !normalizedPublicId) {
    dbg("findPostByRoute", {
      input: { scope, ownerSlug, postType, publicId },
      normalized: {
        scope: normalizedScope,
        postType: normalizedPostType,
        ownerSlug: normalizedOwnerSlug,
        publicId: normalizedPublicId,
      },
      reason: "invalid-route-parameters",
    });
    return null;
  }

  const owner =
    normalizedScope === "u"
      ? canonicalUsersByHandle.get(normalizedOwnerSlug)
      : forumsBySlug.get(normalizedOwnerSlug);

  if (!owner) {
    if (isPost404DebugEnabled()) {
      dbg("findPostByRoute", {
        input: { scope, ownerSlug, postType, publicId },
        normalized: {
          scope: normalizedScope,
          postType: normalizedPostType,
          ownerSlug: normalizedOwnerSlug,
          publicId: normalizedPublicId,
        },
        ownerFound: false,
        ownerId: null,
        sameIdPosts: postsCollection
          .filter((post) => post.publicId === normalizedPublicId)
          .map((post) => ({
            type: post.type,
            container: post.container,
            isPublic: isPublicPost(post),
          })),
      });
    }
    return null;
  }

  const resolvedPost =
    postsCollection.find(
      (post) =>
        isPublicPost(post) &&
        post.type === normalizedPostType &&
        post.publicId === normalizedPublicId &&
        post.container?.type === (normalizedScope === "u" ? "user" : "forum") &&
        post.container?.id === owner._id
    ) ?? null;

  if (!resolvedPost && isPost404DebugEnabled()) {
    dbg("findPostByRoute", {
      input: { scope, ownerSlug, postType, publicId },
      normalized: {
        scope: normalizedScope,
        postType: normalizedPostType,
        ownerSlug: normalizedOwnerSlug,
        publicId: normalizedPublicId,
      },
      ownerFound: Boolean(owner),
      ownerId: owner?._id ?? null,
      sameIdPosts: postsCollection
        .filter((post) => post.publicId === normalizedPublicId)
        .map((post) => ({
          type: post.type,
          container: post.container,
          isPublic: isPublicPost(post),
        })),
    });
  }

  return resolvedPost;
}

export function findPostByIdOrPublicId(type, idOrPublicId) {
  const normalizedPostType = normalizePostType(type);
  const normalizedId = String(idOrPublicId ?? "").trim();
  if (!normalizedPostType || !normalizedId) return null;

  const post = postsById.get(normalizedId) ?? postsByPublicId.get(normalizedId);
  if (post && post.type === normalizedPostType && isPublicPost(post)) {
    return post;
  }
  return null;
}

export function adaptPostDocumentToUiEntity(post = {}) {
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
    publishedAt: post.publishedAt ?? null,
    updatedAt: post.updatedAt ?? null,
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
    container: post.container
      ? { type: post.container.type, id: post.container.id }
      : null,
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

export function resolvePostRouteEntity(routeParams = {}) {
  const post = findPostByRoute(routeParams);
  if (!post) return null;

  return {
    post,
    entity: adaptPostDocumentToUiEntity(post),
    entityType: post.type,
  };
}

export function listPostDocuments() {
  return postsCollection;
}

export { getPostRouteParts, normalizePostType, normalizeRouteScope };
