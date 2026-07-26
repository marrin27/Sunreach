import http, { isMockApiMode } from "@/api/httpClient";
import { adaptFeedEnvelopeItemToNews } from "@/features/feeds/repositories/feedEnvelopeAdapter";
import { getUserByHandle } from "@/repositories/user";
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
 * Loads the backend payload that initializes the Profile interface.
 *
 * Accepts either a backend user id or a public handle — the backend resolves
 * whichever was given. Callers pass the id when they already have it (own
 * session, embedded feed author id) and the handle otherwise (profile routes
 * reached only by `/u/:handle`), without needing two separate call paths.
 *
 * @param {string} identifier Backend user id or handle (with or without `@`).
 * @param {Object} [fallbackProfile={}] Mock-mode profile fallback.
 * @returns {Promise<Object|null>} Profile UI entity with an initial timeline.
 */
export async function fetchProfilePage(identifier, fallbackProfile = {}) {
  const safeIdentifier = String(identifier ?? "").replace(/^@+/, "").trim();
  if (!safeIdentifier) {
    return null;
  }

  if (isMockApiMode()) {
    return getUserByHandle(fallbackProfile?.handle ?? identifier, fallbackProfile ?? {});
  }

  const payload = await http.get(`/users/${encodeURIComponent(safeIdentifier)}`);
  return mapUserDetailPayload(payload);
}