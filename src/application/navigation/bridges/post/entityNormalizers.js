/**
 * Entity normalizers for the application layer.
 *
 * Centralizes id/handle/forum extraction from DTOs so post navigation,
 * resolvers, and route builders don't repeat heuristic fallback chains
 * (e.g. `newsId ?? opinionId ?? id`, `forum?.routeId ?? forumId ?? forumName`).
 *
 * These normalizers operate at the application boundary and do not call
 * repositories or cache.
 */
import { buildRouteTextToken } from "@/application/routing/textTokens";

/**
 * Normalizes a post entity into a canonical shape.
 *
 * @param {Object|null} dto - Raw post entity (news or opinion).
 * @returns {Object|null} Canonical post entity or null.
 */
export function normalizePostEntity(dto) {
  if (!dto || typeof dto !== "object") return null;

  const firstNonEmpty = (...values) =>
    values.find((value) => value !== null && value !== undefined && String(value).trim() !== "");
  const backingId = firstNonEmpty(dto.entityId, dto._id);
  const id = firstNonEmpty(backingId, dto.id, dto.newsId, dto.opinionId, dto.publicId);
  if (!id) return null;
  const routeId =
    firstNonEmpty(
      dto.publicId,
      backingId && String(dto.id ?? "") !== String(backingId) ? dto.id : null,
      dto.newsId,
      dto.opinionId,
      backingId ? null : dto.id
    ) ?? null;

  const type = dto.type ?? (dto.newsId !== undefined ? "news" : dto.opinionId !== undefined ? "opinion" : "news");

  return {
    id: String(id),
    type,
    publicId: routeId,
    handle: dto.handle ?? dto.createdBy?.handle ?? null,
    forumId: dto.forumId ?? dto.forum?.id ?? dto.forum?.routeId ?? null,
    container: dto.container ?? null,
  };
}

/**
 * Normalizes a forum reference from a DTO into a canonical shape.
 *
 * @param {Object|null} dto - Raw dto with forum metadata.
 * @returns {Object|null} Canonical forum ref `{ id, routeId }` or null.
 */
export function normalizeForumRef(dto) {
  if (!dto || typeof dto !== "object") return null;

  const forum = dto.forum ?? {};
  const rawId =
    forum.routeId ||
    forum.routeSlug ||
    dto.forumRouteId ||
    dto.forumRouteSlug ||
    forum.slug ||
    dto.forumName ||
    dto.forumTitle ||
    forum.title ||
    dto.forumId ||
    forum.id ||
    null;
  if (!rawId) return null;

  const routeId = buildRouteTextToken(String(rawId), {
    lowercase: true,
    normalizeDiacritics: true,
    stripInvalidChars: true,
  })?.replace(/\+/g, "-");

  if (!routeId) return null;

  return {
    id: routeId,
    routeId: forum.routeId || forum.routeSlug || forum.slug || routeId,
    name: forum.name ?? null,
    title: forum.title ?? null,
  };
}

/**
 * Normalizes a user reference from a DTO into a canonical shape.
 *
 * @param {Object|null} dto - Raw dto with user metadata.
 * @returns {Object|null} Canonical user ref `{ id, handle }` or null.
 */
export function normalizeUserRef(dto) {
  if (!dto || typeof dto !== "object") return null;

  const id = dto.id ?? dto.userId ?? dto.createdBy?.id ?? null;
  const handle = dto.handle ?? dto.createdBy?.handle ?? dto.username ?? null;

  if (!id && !handle) return null;

  return {
    id: id ? String(id) : null,
    handle: handle ? String(handle) : null,
  };
}
