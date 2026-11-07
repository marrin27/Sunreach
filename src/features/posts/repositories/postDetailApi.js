import http, { getApiBaseUrl, isMockApiMode } from "@/api/httpClient";
import { adaptPostEnvelopeItemToNews } from "./postEnvelopeAdapter";
import { adaptPostComment } from "./postCommentAdapter";
import { resolvePostRouteEntity } from "./postDocument.repository.mock";
import { dbg } from "@/utils/debugPost404";

const pendingPostDetailRequests = new Map();

function normalizeRouteSegment(value) {
  return String(value ?? "").trim();
}

function buildPostDetailPath({ scope, ownerSlug, postType, publicId } = {}) {
  const safeScope = normalizeRouteSegment(scope);
  const safeOwnerSlug = normalizeRouteSegment(ownerSlug);
  const safePostType = normalizeRouteSegment(postType);
  const safePublicId = normalizeRouteSegment(publicId);

  if (!safeScope || !safeOwnerSlug || !safePostType || !safePublicId) {
    return null;
  }

  const path = `/posts/${encodeURIComponent(safeScope)}/${encodeURIComponent(safeOwnerSlug)}/${encodeURIComponent(safePostType)}/${encodeURIComponent(safePublicId)}`;
  dbg("fetch:route-path", {
    input: { scope, ownerSlug, postType, publicId },
    normalized: {
      scope: safeScope,
      ownerSlug: safeOwnerSlug,
      postType: safePostType,
      publicId: safePublicId,
    },
    path,
  });
  return path;
}

function summarizeErrorPayload(payload) {
  if (typeof payload === "string") return payload.slice(0, 500);
  if (!payload || typeof payload !== "object") return payload ?? null;

  const detail = payload.detail;
  return {
    keys: Object.keys(payload),
    detail:
      typeof detail === "string"
        ? detail
        : Array.isArray(detail)
          ? detail.slice(0, 3).map((item) => ({
              loc: item?.loc ?? null,
              msg: item?.msg ?? null,
              type: item?.type ?? null,
            }))
          : null,
    message: typeof payload.message === "string" ? payload.message : null,
  };
}

function adaptPostDetailResponse(data = {}, routeParams = {}) {
  const item = data?.item;
  if (!item || typeof item !== "object") {
    throw new Error("Invalid post detail response");
  }

  const entityType = item.entityType ?? "news";
  const entity = item.entity && typeof item.entity === "object" ? item.entity : {};
  const baseEntity = adaptPostEnvelopeItemToNews(item);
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
      postRouteParams: {
        scope: routeParams.scope ?? data.scope ?? null,
        ownerSlug: routeParams.ownerSlug ?? data.ownerSlug ?? null,
        postType: routeParams.postType ?? entityType,
        publicId: routeParams.publicId ?? detailEntity.publicId ?? detailEntity.id ?? null,
      },
      comments: Array.isArray(data.parentComments)
        ? data.parentComments.map(adaptPostComment)
        : [],
      parentCommentsLimit: Number(data.parentCommentsLimit ?? 0),
      parentCommentsNextCursor: data.parentCommentsNextCursor ?? data.nextParentCommentsCursor ?? null,
      hasMoreParentComments: Boolean(data.hasMoreParentComments),
    },
  };
}

/**
 * Resolves a canonical post detail route through the backend when available.
 *
 * Mock mode keeps using the local Mongo-like fixtures. Real mode calls the
 * public route resolver endpoint and only adapts DTO fields to the UI contract.
 *
 * @param {Object} routeParams Canonical route params.
 * @returns {Promise<{entityType: string, entity: Object}|null>}
 */
export async function fetchPostRouteDetail(routeParams = {}) {
  const mock = isMockApiMode();
  dbg("fetch:start", { routeParams, mock });
  if (mock) {
    const resolved = resolvePostRouteEntity(routeParams);
    if (!resolved) return null;
    return {
      entityType: resolved.entityType,
      entity: resolved.entity,
    };
  }

  const path = buildPostDetailPath(routeParams);
  if (!path) {
    return null;
  }
  dbg("fetch:path", {
    baseUrl: getApiBaseUrl(),
    path,
    requestUrl: `${getApiBaseUrl()}${path}`,
    routeParams,
  });

  const pendingRequest = pendingPostDetailRequests.get(path);
  if (pendingRequest) {
    return pendingRequest;
  }

  const request = http
    .get(path, { auth: false, retryOnAuth: false })
    .then((data) => adaptPostDetailResponse(data, routeParams));
  pendingPostDetailRequests.set(path, request);

  try {
    return await request;
  } catch (error) {
    dbg("fetch:error", {
      path,
      status: error?.status ?? error?.response?.status ?? null,
      message: error?.message ?? "Unknown error",
      payload: summarizeErrorPayload(error?.payload),
    });
    throw error;
  } finally {
    if (pendingPostDetailRequests.get(path) === request) {
      pendingPostDetailRequests.delete(path);
    }
  }
}

export { adaptPostDetailResponse, buildPostDetailPath };
