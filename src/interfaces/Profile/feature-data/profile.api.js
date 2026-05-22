import http, { isMockApiMode } from "@/api/httpClient";
import { adaptFeedEnvelopeItemToNews } from "@/features/feeds/repositories/feedEnvelopeAdapter";
import { getProfileByHandle } from "@/repositories/profile/selectors";
import { normalizeProfileShape } from "@/repositories/shared/normalizers";
import { isObjectPayload } from "@/repositories/shared/apiRepository";

/**
 * Loads the backend payload that initializes the Profile interface.
 *
 * The endpoint returns the public profile plus the initial recent-news slice
 * shown by the default Profile timeline tab.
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
    return getProfileByHandle(fallbackProfile?.handle, fallbackProfile);
  }

  const payload = await http.get(`/users/${encodeURIComponent(safeUserId)}`);
  if (!isObjectPayload(payload) || !isObjectPayload(payload.user)) {
    throw new Error("La respuesta de user profile no es valida");
  }

  return normalizeProfileShape({
    ...payload.user,
    timeline: Array.isArray(payload.recentNews)
      ? payload.recentNews.map(adaptFeedEnvelopeItemToNews)
      : [],
    hasMoreNews: payload.hasMoreNews === true,
    recentNewsLimit: Number(payload.recentNewsLimit ?? 0),
  });
}
