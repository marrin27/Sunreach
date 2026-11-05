import { getExploreParaTiTopTrends } from "@/features/explore/repositories/explore.repository";

/**
 * Returns the standard trend items used in the PostDetailPanel aside.
 *
 * @returns {Array<Object>} Explore trend items.
 */
export function buildPostDetailAsideTrends() {
  return getExploreParaTiTopTrends();
}
