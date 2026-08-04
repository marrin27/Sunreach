import { getExploreParaTiTopTrends } from "@/features/explore/repositories/explore.repository";

/**
 * Returns the standard trend items used in the Profile aside.
 *
 * @returns {Array<Object>} Explore trend items.
 */
export function buildProfileAsideTrends() {
  return getExploreParaTiTopTrends();
}

/**
 * Maps user recommendations into aside panel items.
 * 
 * @param {Object} user - Current user entity.
 * @returns {Array<Object>} Related user projections.
 */
export function mapRelatedUsers(user) {
  if (!Array.isArray(user?.recommendedUsers)) {
    return [];
  }

  return user.recommendedUsers.filter(Boolean);
}
