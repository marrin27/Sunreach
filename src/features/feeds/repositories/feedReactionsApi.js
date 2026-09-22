import httpClient, { isMockApiMode } from "@/api/httpClient";
import { getFeedRouteParts, normalizeFeedType, normalizeRouteScope } from "../model/feedRouteParams";

const SUPPORTED_ENTITY_TYPES = new Set(["news", "opinion"]);
const SUPPORTED_VOTE_VALUES = new Set([-1, 1]);

function resolveEntityType(entityType) {
  const normalizedEntityType = String(entityType ?? "").trim().toLowerCase();

  if (!SUPPORTED_ENTITY_TYPES.has(normalizedEntityType)) {
    throw new Error(`Tipo de feed no soportado: ${entityType}`);
  }

  return normalizedEntityType;
}

function resolvePostId(postId) {
  const normalizedPostId = String(postId ?? "").trim();

  if (!normalizedPostId) {
    throw new Error("El identificador del feed es obligatorio.");
  }

  return normalizedPostId;
}

function resolveOwnerSlug(ownerSlug) {
  const normalizedOwnerSlug = String(ownerSlug ?? "").trim();

  if (!normalizedOwnerSlug) {
    throw new Error("El propietario del feed es obligatorio.");
  }

  return normalizedOwnerSlug;
}

function resolveRouteParams({
  entity,
  routeParams,
  scope,
  ownerSlug,
  feedType,
  publicId,
  entityType,
  postId,
} = {}) {
  const explicitRouteParams = {
    scope: scope ?? routeParams?.scope ?? entity?.feedRouteParams?.scope,
    ownerSlug: ownerSlug ?? routeParams?.ownerSlug ?? entity?.feedRouteParams?.ownerSlug,
    feedType:
      feedType ??
      routeParams?.feedType ??
      entity?.feedRouteParams?.feedType ??
      entityType ??
      entity?.type ??
      entity?.entityType,
    publicId:
      publicId ??
      routeParams?.publicId ??
      entity?.feedRouteParams?.publicId ??
      entity?.publicId ??
      postId,
  };

  const resolvedFromEntity = entity ? getFeedRouteParts(entity) : null;
  const resolvedScope =
    normalizeRouteScope(explicitRouteParams.scope) ?? resolvedFromEntity?.scope;
  const resolvedOwnerSlug =
    String(explicitRouteParams.ownerSlug ?? resolvedFromEntity?.ownerSlug ?? "").trim();
  const resolvedFeedType =
    normalizeFeedType(explicitRouteParams.feedType) ?? resolvedFromEntity?.feedType;
  const resolvedPublicId =
    String(explicitRouteParams.publicId ?? resolvedFromEntity?.publicId ?? "").trim();

  if (!resolvedScope || !resolvedOwnerSlug || !resolvedFeedType || !resolvedPublicId) {
    throw new Error("Could not resolve public feed route.");
  }

  return {
    scope: resolvedScope,
    ownerSlug: resolveOwnerSlug(resolvedOwnerSlug),
    feedType: resolveEntityType(resolvedFeedType),
    publicId: resolvePostId(resolvedPublicId),
  };
}

function buildFeedReactionPath(routeParams, action) {
  return `/feeds/${encodeURIComponent(routeParams.scope)}/${encodeURIComponent(routeParams.ownerSlug)}/${encodeURIComponent(routeParams.feedType)}/${encodeURIComponent(routeParams.publicId)}/${action}`;
}

function resolveVoteValue(value) {
  const numericValue = Number(value);

  if (!SUPPORTED_VOTE_VALUES.has(numericValue)) {
    throw new Error("El valor del voto debe ser -1 o 1.");
  }

  return numericValue;
}

export function normalizeFeedReactionResponse(payload = {}) {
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

export async function voteFeedItem(options = {}) {
  const routeParams = resolveRouteParams(options);
  const safeValue = resolveVoteValue(options.value);

  if (isMockApiMode()) {
    // FeedItemActionsBar already applies the vote optimistically before this
    // resolves; mock mode just echoes the requested value back so the
    // reconciliation step in toggleInteraction doesn't fight that local state.
    return normalizeFeedReactionResponse({
      postId: routeParams.publicId,
      entityType: routeParams.feedType,
      kind: "vote",
      value: safeValue,
    });
  }

  const payload = await httpClient.post(buildFeedReactionPath(routeParams, "vote"), {
    value: safeValue,
  });

  return normalizeFeedReactionResponse(payload);
}

export async function deleteFeedItemVote(options = {}) {
  const routeParams = resolveRouteParams(options);

  if (!isMockApiMode()) {
    await httpClient.delete(buildFeedReactionPath(routeParams, "vote"));
  }

  return normalizeFeedReactionResponse({
    postId: routeParams.publicId,
    entityType: routeParams.feedType,
    kind: "vote",
    value: 0,
  });
}

export async function repostFeedItem(options = {}) {
  const routeParams = resolveRouteParams(options);

  if (isMockApiMode()) {
    // Reposts are idempotent server-side (backend README: "increments stats
    // only when the repost becomes active for the first time"), so the mock
    // always echoes back the active state.
    return normalizeFeedReactionResponse({
      postId: routeParams.publicId,
      entityType: routeParams.feedType,
      kind: "repost",
      value: 1,
    });
  }

  const payload = await httpClient.post(buildFeedReactionPath(routeParams, "repost"));

  return normalizeFeedReactionResponse(payload);
}

export const deletePostVote = deleteFeedItemVote;
export const normalizePostReactionResponse = normalizeFeedReactionResponse;
export const repostPost = repostFeedItem;
export const votePost = voteFeedItem;
