import http, { isMockApiMode } from "@/api/httpClient";
import { adaptFeedEnvelopeItemToNews } from "./feedEnvelopeAdapter";
import { resolveFeedRouteEntity } from "./feedDocument.repository.mock";

function normalizeRouteSegment(value) {
  return String(value ?? "").trim();
}

function buildFeedDetailPath({ scope, ownerSlug, feedType, publicId } = {}) {
  const safeScope = normalizeRouteSegment(scope);
  const safeOwnerSlug = normalizeRouteSegment(ownerSlug);
  const safeFeedType = normalizeRouteSegment(feedType);
  const safePublicId = normalizeRouteSegment(publicId);

  if (!safeScope || !safeOwnerSlug || !safeFeedType || !safePublicId) {
    return null;
  }

  return `/feeds/${encodeURIComponent(safeScope)}/${encodeURIComponent(safeOwnerSlug)}/${encodeURIComponent(safeFeedType)}/${encodeURIComponent(safePublicId)}`;
}

function adaptParentComment(comment = {}) {
  const createdAt = comment.createdAt ?? comment.updatedAt ?? null;
  return {
    ...comment,
    id: String(comment.id ?? comment._id ?? ""),
    newsedAt: createdAt,
    displayName: comment.displayName ?? "",
    handle: comment.handle ?? "",
    avatarUrl: comment.avatarUrl ?? null,
    text: comment.text ?? "",
    likes: Number(comment.likes ?? 0),
    dislikes: Number(comment.dislikes ?? 0),
    mode: comment.mode ?? "comments",
    intent: comment.intent ?? null,
    replies: Array.isArray(comment.replies) ? comment.replies : [],
    repliesLimit: Number(comment.repliesLimit ?? 0),
    repliesNextCursor: comment.repliesNextCursor ?? comment.nextRepliesCursor ?? null,
    hasMoreReplies: Boolean(comment.hasMoreReplies),
    attachments: {
      media: Array.isArray(comment.attachments?.media) ? comment.attachments.media : [],
      links: Array.isArray(comment.attachments?.links) ? comment.attachments.links : [],
    },
  };
}

function adaptFeedDetailResponse(data = {}, routeParams = {}) {
  const item = data?.item;
  if (!item || typeof item !== "object") {
    throw new Error("Invalid feed detail response");
  }

  const entityType = item.entityType ?? "news";
  const entity = item.entity && typeof item.entity === "object" ? item.entity : {};
  const baseEntity = adaptFeedEnvelopeItemToNews(item);
  const detailEntity =
    entityType === "opinion"
      ? {
          ...baseEntity,
          status: entity.status === "published" ? "active" : (entity.status ?? "active"),
          context: entity.opinionData?.context ?? entity.context ?? entity.text ?? baseEntity.text ?? "",
          format: entity.opinionData?.format ?? entity.format ?? "default",
          poll: entity.opinionData?.poll ?? entity.poll ?? null,
          amaQuestions: Array.isArray(entity.opinionData?.amaQuestions)
            ? entity.opinionData.amaQuestions
            : [],
          participantCount: Number(entity.opinionData?.participantCount ?? entity.participantCount ?? 0),
        }
      : baseEntity;

  return {
    entityType,
    entity: {
      ...detailEntity,
      feedRouteParams: {
        scope: routeParams.scope ?? data.scope ?? null,
        ownerSlug: routeParams.ownerSlug ?? data.ownerSlug ?? null,
        feedType: routeParams.feedType ?? entityType,
        publicId: routeParams.publicId ?? detailEntity.publicId ?? detailEntity.id ?? null,
      },
      comments: Array.isArray(data.parentComments)
        ? data.parentComments.map(adaptParentComment)
        : [],
      parentCommentsLimit: Number(data.parentCommentsLimit ?? 0),
      parentCommentsNextCursor: data.parentCommentsNextCursor ?? data.nextParentCommentsCursor ?? null,
      hasMoreParentComments: Boolean(data.hasMoreParentComments),
    },
  };
}

/**
 * Resolves a canonical feed detail route through the backend when available.
 *
 * Mock mode keeps using the local Mongo-like fixtures. Real mode calls the
 * public route resolver endpoint and only adapts DTO fields to the UI contract.
 *
 * @param {Object} routeParams Canonical route params.
 * @returns {Promise<{entityType: string, entity: Object}|null>}
 */
export async function fetchFeedRouteDetail(routeParams = {}) {
  if (isMockApiMode()) {
    const resolved = resolveFeedRouteEntity(routeParams);
    if (!resolved) return null;
    return {
      entityType: resolved.entityType,
      entity: resolved.entity,
    };
  }

  const path = buildFeedDetailPath(routeParams);
  if (!path) return null;

  const data = await http.get(path, { auth: false, retryOnAuth: false });
  return adaptFeedDetailResponse(data, routeParams);
}

export const adaptPostDetailResponse = adaptFeedDetailResponse;
export const buildPostDetailPath = buildFeedDetailPath;
export const fetchPostRouteDetail = fetchFeedRouteDetail;

export { adaptFeedDetailResponse, buildFeedDetailPath };
