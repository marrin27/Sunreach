import httpClient from "@/api/httpClient";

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

export async function voteFeedItem({ entityType, postId, value }) {
  const safeEntityType = resolveEntityType(entityType);
  const safePostId = resolvePostId(postId);
  const safeValue = resolveVoteValue(value);
  const payload = await httpClient.post(
    `/feeds/${safeEntityType}/${encodeURIComponent(safePostId)}/vote`,
    { value: safeValue }
  );

  return normalizeFeedReactionResponse(payload);
}

export async function deleteFeedItemVote({ entityType, postId }) {
  const safeEntityType = resolveEntityType(entityType);
  const safePostId = resolvePostId(postId);
  await httpClient.delete(
    `/feeds/${safeEntityType}/${encodeURIComponent(safePostId)}/vote`
  );

  return normalizeFeedReactionResponse({
    postId: safePostId,
    entityType: safeEntityType,
    kind: "vote",
    value: 0,
  });
}

export async function repostFeedItem({ entityType, postId }) {
  const safeEntityType = resolveEntityType(entityType);
  const safePostId = resolvePostId(postId);
  const payload = await httpClient.post(
    `/feeds/${safeEntityType}/${encodeURIComponent(safePostId)}/repost`
  );

  return normalizeFeedReactionResponse(payload);
}
