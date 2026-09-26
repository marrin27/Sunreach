import httpClient, { isMockApiMode } from "@/api/httpClient";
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

export async function votePostItem(options = {}) {
  const routeParams = resolveRouteParams(options);
  const safeValue = resolveVoteValue(options.value);

  if (isMockApiMode()) {
    // PostItemActionsBar already applies the vote optimistically before this
    // resolves; mock mode just echoes the requested value back so the
    // reconciliation step in toggleInteraction doesn't fight that local state.
    return normalizePostReactionResponse({
      postId: routeParams.publicId,
      entityType: routeParams.postType,
      kind: "vote",
      value: safeValue,
    });
  }

  const payload = await httpClient.post(buildPostReactionPath(routeParams, "vote"), {
    value: safeValue,
  });

  return normalizePostReactionResponse(payload);
}

export async function deletePostItemVote(options = {}) {
  const routeParams = resolveRouteParams(options);

  if (!isMockApiMode()) {
    await httpClient.delete(buildPostReactionPath(routeParams, "vote"));
  }

  return normalizePostReactionResponse({
    postId: routeParams.publicId,
    entityType: routeParams.postType,
    kind: "vote",
    value: 0,
  });
}

export async function repostPostItem(options = {}) {
  const routeParams = resolveRouteParams(options);

  if (isMockApiMode()) {
    // Reposts are idempotent server-side (backend README: "increments stats
    // only when the repost becomes active for the first time"), so the mock
    // always echoes back the active state.
    return normalizePostReactionResponse({
      postId: routeParams.publicId,
      entityType: routeParams.postType,
      kind: "repost",
      value: 1,
    });
  }

  const payload = await httpClient.post(buildPostReactionPath(routeParams, "repost"));

  return normalizePostReactionResponse(payload);
}

export const deletePostVote = deletePostItemVote;
export const repostPost = repostPostItem;
export const votePost = votePostItem;
