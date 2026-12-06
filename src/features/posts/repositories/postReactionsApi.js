import httpClient from "@/api/httpClient";
import { getPostRouteParts, normalizePostType, normalizeRouteScope } from "../model/postRouteParams";

const SUPPORTED_ENTITY_TYPES = new Set(["news", "opinion"]);
const SUPPORTED_VOTE_VALUES = new Set([-1, 1]);

function resolveEntityType(entityType) {
  const normalizedEntityType = String(entityType ?? "").trim().toLowerCase();

  if (!SUPPORTED_ENTITY_TYPES.has(normalizedEntityType)) {
    throw new Error(`Tipo de post no soportado: ${entityType}`);
  }

  return normalizedEntityType;
}

function resolvePostId(postId) {
  const normalizedPostId = String(postId ?? "").trim();

  if (!normalizedPostId) {
    throw new Error("El identificador del post es obligatorio.");
  }

  return normalizedPostId;
}

function resolveOwnerSlug(ownerSlug) {
  const normalizedOwnerSlug = String(ownerSlug ?? "").trim();

  if (!normalizedOwnerSlug) {
    throw new Error("El propietario del post es obligatorio.");
  }

  return normalizedOwnerSlug;
}

function resolveRouteParams({
  entity,
  routeParams,
  scope,
  ownerSlug,
  postType,
  publicId,
  entityType,
  postId,
} = {}) {
  const explicitRouteParams = {
    scope: scope ?? routeParams?.scope ?? entity?.postRouteParams?.scope,
    ownerSlug: ownerSlug ?? routeParams?.ownerSlug ?? entity?.postRouteParams?.ownerSlug,
    postType:
      postType ??
      routeParams?.postType ??
      entity?.postRouteParams?.postType ??
      entityType ??
      entity?.type ??
      entity?.entityType,
    publicId:
      publicId ??
      routeParams?.publicId ??
      entity?.postRouteParams?.publicId ??
      entity?.publicId ??
      postId,
  };

  const resolvedFromEntity = entity ? getPostRouteParts(entity) : null;
  const resolvedScope =
    normalizeRouteScope(explicitRouteParams.scope) ?? resolvedFromEntity?.scope;
  const resolvedOwnerSlug =
    String(explicitRouteParams.ownerSlug ?? resolvedFromEntity?.ownerSlug ?? "").trim();
  const resolvedPostType =
    normalizePostType(explicitRouteParams.postType) ?? resolvedFromEntity?.postType;
  const resolvedPublicId =
    String(explicitRouteParams.publicId ?? resolvedFromEntity?.publicId ?? "").trim();

  if (!resolvedScope || !resolvedOwnerSlug || !resolvedPostType || !resolvedPublicId) {
    throw new Error("Could not resolve public post route.");
  }

  return {
    scope: resolvedScope,
    ownerSlug: resolveOwnerSlug(resolvedOwnerSlug),
    postType: resolveEntityType(resolvedPostType),
    publicId: resolvePostId(resolvedPublicId),
  };
}

function buildPostReactionPath(routeParams, action) {
  return `/posts/${encodeURIComponent(routeParams.scope)}/${encodeURIComponent(routeParams.ownerSlug)}/${encodeURIComponent(routeParams.postType)}/${encodeURIComponent(routeParams.publicId)}/${action}`;
}

function resolveVoteValue(value) {
  const numericValue = Number(value);

  if (!SUPPORTED_VOTE_VALUES.has(numericValue)) {
    throw new Error("El valor del voto debe ser -1 o 1.");
  }

  return numericValue;
}

/**
 * Normalizes a vote or repost response into the shared reaction shape.
 *
 * @param {Object} [payload={}] Backend reaction payload.
 * @returns {Object} Reaction identity and value fields.
 */
export function normalizePostReactionResponse(payload = {}) {
  return {
    postId: payload?.postId ?? null,
    userId: payload?.userId ?? null,
    entityType: payload?.entityType ?? null,
    kind: payload?.kind ?? null,
    value: Number(payload?.value ?? 0),
    createdAt: payload?.createdAt ?? null,
    updatedAt: payload?.updatedAt ?? null,
  };
}

/**
 * Sets or updates a post vote.
 *
 * @param {Object} [options={}] Route identity and vote options.
 * @param {number} options.value Supported vote value: `1` or `-1`.
 * @returns {Promise<Object>} Normalized reaction response.
 * @throws {Error} When the route or vote value is invalid.
 */
export async function votePostItem(options = {}) {
  const routeParams = resolveRouteParams(options);
  const safeValue = resolveVoteValue(options.value);

  const payload = await httpClient.post(buildPostReactionPath(routeParams, "vote"), {
    value: safeValue,
  });

  return normalizePostReactionResponse(payload);
}

/**
 * Removes the current user's vote from a post.
 *
 * @param {Object} [options={}] Canonical route and entity options.
 * @returns {Promise<Object>} Locally normalized cleared-vote response.
 */
export async function deletePostItemVote(options = {}) {
  const routeParams = resolveRouteParams(options);

  await httpClient.delete(buildPostReactionPath(routeParams, "vote"));

  return normalizePostReactionResponse({
    postId: routeParams.publicId,
    entityType: routeParams.postType,
    kind: "vote",
    value: 0,
  });
}

/**
 * Adds or toggles a repost through the canonical post route.
 *
 * @param {Object} [options={}] Canonical route and entity options.
 * @returns {Promise<Object>} Normalized backend reaction response.
 */
export async function repostPostItem(options = {}) {
  const routeParams = resolveRouteParams(options);

  const payload = await httpClient.post(buildPostReactionPath(routeParams, "repost"));

  return normalizePostReactionResponse(payload);
}

export const deletePostVote = deletePostItemVote;
export const repostPost = repostPostItem;
export const votePost = votePostItem;
