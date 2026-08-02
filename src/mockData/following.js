import {
  CANONICAL_USERS,
  listCanonicalFollowingForHandle,
  normalizeCanonicalHandle,
} from "./canonical";
import { CURRENT_USER_HANDLE } from "./users";

const FOLLOWING_SUGGESTION_REASONS = {
  "monitorciudad": "Publica alertas verificadas sobre transito, clima y servicios urbanos",
  "salud_24h": "Comparte partes sanitarios y contexto preventivo para coberturas locales",
  "agendacultural": "Agrupa eventos confirmados y avisos culturales de interes comunitario",
};

/**
 * User rows for the Following interface derived from canonical follows.
 *
 * @type {Array<Object>}
 */
export const FOLLOWING_USERS_DATASET = listCanonicalFollowingForHandle(
  CURRENT_USER_HANDLE
).map((user) => {
  const normalizedHandle = normalizeCanonicalHandle(user.handle);
  const canonicalUser = CANONICAL_USERS.find(
    (candidate) => normalizeCanonicalHandle(candidate.handle) === normalizedHandle
  );

  return {
    id: user.id ?? user._id,
    handle: user.handle,
    displayName: canonicalUser?.displayName ?? user.displayName ?? "",
    initials: canonicalUser?.initials ?? user.initials ?? "",
    followerCount: user.stats?.followers ?? 0,
    summary: canonicalUser?.bio || user.bio || canonicalUser?.displayName || user.displayName || "",
    hasUnseenContent: Boolean(canonicalUser?.stats?.news && canonicalUser.stats.news > 1000),
    notificationsEnabled: true,
    tags: canonicalUser?.tags ?? user.tags ?? [],
  };
});

/**
 * Suggested user rows for the Following aside and discovery flows.
 *
 * @type {Array<Object>}
 */
export const FOLLOWING_SUGGESTIONS_DATASET = Object.entries(
  FOLLOWING_SUGGESTION_REASONS
)
  .map(([handle, reason]) => {
    const user = CANONICAL_USERS.find(
      (candidate) => normalizeCanonicalHandle(candidate.handle) === handle
    );

    return user
      ? {
          id: user.id ?? user._id,
          handle: user.handle,
          displayName: user.displayName,
          initials: user.initials ?? "",
          summary: user.bio || user.displayName || "",
          reason,
        }
      : null;
  })
  .filter(Boolean);
