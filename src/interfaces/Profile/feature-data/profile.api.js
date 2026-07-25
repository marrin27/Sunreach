import http, { isMockApiMode } from "@/api/httpClient";
import { adaptFeedEnvelopeItemToNews } from "@/features/feeds/repositories/feedEnvelopeAdapter";
import { getUserByHandle, findUserByHandle } from "@/repositories/user";
import { normalizeUserShape } from "@/repositories/shared";
import { isObjectPayload } from "@/repositories/shared/apiRepository";

function mapUserDetailPayload(payload) {
  if (!isObjectPayload(payload) || !isObjectPayload(payload.user)) {
    throw new Error("La respuesta de user profile no es valida");
  }

  return normalizeUserShape({
    ...payload.user,
    timeline: Array.isArray(payload.recentNews)
      ? payload.recentNews.map(adaptFeedEnvelopeItemToNews)
      : [],
    hasMoreNews: payload.hasMoreNews === true,
    recentNewsLimit: Number(payload.recentNewsLimit ?? 0),
  });
}

/**
 * Loads the backend payload that initializes the Profile interface, by id.
 *
 * @param {string} userId Backend user identifier.
 * @param {Object} [fallbackProfile={}] Mock-mode profile fallback.
 * @returns {Promise<Object|null>} Profile UI entity with an initial timeline.
 */
export async function fetchProfilePageByUserId(userId, fallbackProfile = {}) {
  const safeUserId = String(userId ?? "").trim();
  if (!safeUserId) {
    return null;
  }

  if (isMockApiMode()) {
    return getUserByHandle(fallbackProfile?.handle, fallbackProfile ?? {});
  }

  const payload = await http.get(`/users/${encodeURIComponent(safeUserId)}`);
  return mapUserDetailPayload(payload);
}

/**
 * Loads the backend payload that initializes the Profile interface, by handle.
 *
 * Preferred over `fetchProfilePageByUserId` for profile routes reached without
 * a backend user id in the URL (e.g. `/u/:handle` links shared without the
 * `userId` query param), avoiding a Mongo ObjectId leaking into public URLs.
 *
 * @param {string} handle User handle, with or without leading `@`.
 * @param {Object} [fallbackProfile={}] Mock-mode profile fallback.
 * @returns {Promise<Object|null>} Profile UI entity with an initial timeline.
 */
export async function fetchProfilePageByHandle(handle, fallbackProfile = {}) {
  const safeHandle = String(handle ?? "").replace(/^@+/, "").trim();
  if (!safeHandle) {
    return null;
  }

  if (isMockApiMode()) {
    return getUserByHandle(fallbackProfile?.handle ?? handle, fallbackProfile ?? {});
  }

  // Resolve local user by handle to get the real Mongo ObjectId, then fetch
  // by the existing /users/<userId> endpoint (by-handle endpoint does not exist).
  const localUser = findUserByHandle(safeHandle, fallbackProfile ?? {});
  const resolvedUserId = localUser?.id ?? "";
  if (!resolvedUserId) {
    return null;
  }

  const payload = await http.get(`/users/${encodeURIComponent(resolvedUserId)}`);
  return mapUserDetailPayload(payload);
}
