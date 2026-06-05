import { getExploreParaTiTopTrends } from "../../../../features/explore/repositories/explore.repository";

/**
 * Returns the standard trend items used in the Profile aside rail.
 *
 * @returns {Array<Object>} Explore trend items.
 */
export function buildProfileAsideTrends() {
  return getExploreParaTiTopTrends();
}

/**
 * Maps profile recommendations into aside panel items.
 *
 * @param {Object} profile - Current profile entity.
 * @returns {Array<Object>} Related profile projections.
 */
export function mapRelatedProfiles(profile) {
  if (!Array.isArray(profile?.recommendedProfiles)) {
    return [];
  }

  return profile.recommendedProfiles.filter(Boolean);
}
