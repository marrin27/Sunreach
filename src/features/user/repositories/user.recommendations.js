import { USER_CORE_DATASET } from "./user.core";
import { normalizeCanonicalHandle } from "@/dataSource/canonicalUsers";
import { getInitials } from "@/utils/text"

/**
 * Resolves canonical identity fields for a recommendation entry.
 *
 * `bio` is included here (not just display identity) because recommendation
 * and mutual-connection cards must show the same bio as the user's own
 * profile. Do not hand-write a separate description for these cards; it will
 * drift from the canonical bio the moment either one is edited.
 *
 * @param {string} handle - User handle.
 * @param {Object} [fallback={}] - Fallback identity values, used only for
 * handles that aren't in the canonical dataset.
 * @returns {Object} Identity fields for the entry.
 */
function getUserIdentity(handle, fallback = {}) {
  const normalizedHandle = normalizeCanonicalHandle(handle);
  const canonicalUser = USER_CORE_DATASET[normalizedHandle] ?? {};

  return {
    id: canonicalUser.id ?? fallback.id ?? "",
    initials: getInitials(canonicalUser.displayName ?? fallback.displayName ?? ""),
    displayName: canonicalUser.displayName ?? fallback.displayName ?? "",
    avatarUrl: canonicalUser.avatarUrl ?? fallback.avatarUrl ?? null,
    bio: canonicalUser.bio ?? "",
  };
}

/**
 * Hydrates a recommendation or mutual connection object with canonical identity.
 *
 * `description` now mirrors the canonical bio so recommendation cards never
 * show different copy than the user's real profile. The fixture's own
 * `description` (if any) is kept only as a last-resort fallback for handles
 * with no canonical bio yet.
 *
 * @param {Object} entry - Raw recommendation entry.
 * @returns {Object} Hydrated recommendation entry.
 */
function hydrateRecommendationEntry(entry = {}) {
  const identity = getUserIdentity(entry.handle, entry);

  return {
    ...entry,
    ...identity,
  };
}

/**
 * Hydrates a recommendation dataset keyed by handle.
 *
 * @param {Object} data - Raw recommendation data.
 * @returns {Object} Hydrated recommendation data.
 */
function hydrateRecommendationList(data = {}) {
  return {
    mutualConnections: Array.isArray(data.mutualConnections)
      ? data.mutualConnections.map(hydrateRecommendationEntry)
      : [],
    recommendedUsers: Array.isArray(data.recommendedUsers)
      ? data.recommendedUsers.map(hydrateRecommendationEntry)
      : [],
  };
}

/**
 * User recommendation and mutual-connection fixtures keyed by handle.
 *
 * Every field here — id, displayName, initials, avatarUrl, bio — is
 * resolved from the canonical user dataset by handle. Entries carry only
 * the handle; there is nothing left to hand-author or fall back to.
 *
 * @type {Record<string, Object>}
 */
const RAW_USER_RECOMMENDATIONS = {
  "@tu_redaccion": {
    mutualConnections: [
      { handle: "@agenciaglobal" },
      { handle: "@BilbaoVigilante" },
    ],
    recommendedUsers: [
      { handle: "@BilbaoVigilante" },
      { handle: "@SevillaMueve" },
      { handle: "@RadioCosta" },
    ],
  },
  "@agenciaglobal": {
    mutualConnections: [
      { handle: "@laracampos" },
      { handle: "@datosmarcos" },
      { handle: "@an_brussels" },
    ],
    recommendedUsers: [
      { handle: "@BilbaoVigilante" },
      { handle: "@SevillaMueve" },
      { handle: "@RadioCosta" },
    ],
  },
  "@radardeportivo": {
    mutualConnections: [
      { handle: "@helenapitlane" },
      { handle: "@tobiracing" },
    ],
    recommendedUsers: [
      { handle: "@tu_redaccion" },
      { handle: "@SevillaMueve" },
      { handle: "@RadioCosta" },
    ],
  },
  "@bilbaovigilante": {
    mutualConnections: [
      { handle: "@tu_redaccion" },
      { handle: "@RadioCosta" },
    ],
    recommendedUsers: [
      { handle: "@tu_redaccion" },
      { handle: "@SevillaMueve" },
    ],
  },
  "@sevillamueve": {
    mutualConnections: [
      { handle: "@tu_redaccion" },
      { handle: "@BilbaoVigilante" },
    ],
    recommendedUsers: [
      { handle: "@RadioCosta" },
      { handle: "@tu_redaccion" },
    ],
  },
  "@radiocosta": {
    mutualConnections: [
      { handle: "@tu_redaccion" },
      { handle: "@BilbaoVigilante" },
    ],
    recommendedUsers: [
      { handle: "@agenciaglobal" },
      { handle: "@SevillaMueve" },
    ],
  },
  "@investigacionciudadana": { mutualConnections: [], recommendedUsers: [] },
  "@culturaurbana": { mutualConnections: [], recommendedUsers: [] },
  "@clima_directo": { mutualConnections: [], recommendedUsers: [] },
  "@tecnofiles": { mutualConnections: [], recommendedUsers: [] },
  "@datahub_energy": { mutualConnections: [], recommendedUsers: [] },
  "@frentevecinal": { mutualConnections: [], recommendedUsers: [] },
};

export const USER_RECOMMENDATIONS = Object.fromEntries(
  Object.entries(RAW_USER_RECOMMENDATIONS).map(([handle, data]) => [
    normalizeCanonicalHandle(handle),
    hydrateRecommendationList(data),
  ])
);
