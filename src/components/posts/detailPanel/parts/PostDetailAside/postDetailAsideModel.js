import { getExploreParaTiTopTrends } from "@/features/explore/repositories/explore.repository";
import { getUserByHandle } from "@/features/user/repositories/selectors";
import { getFeedAuthorInitials } from "@/components/posts/shared/avatar/renderPostAvatar";

const FEATURED_SOURCE_HANDLES = ["@BilbaoVigilante", "@SevillaMueve", "@RadioCosta"];

/**
 * Returns the standard trend items used in the PostDetailPanel aside.
 *
 * @returns {Array<Object>} Explore trend items.
 */
export function buildFeedDetailAsideTrends() {
  return getExploreParaTiTopTrends();
}

/**
 * Resolves the featured source profiles shown in the PostDetailPanel aside.
 *
 * @returns {Array<Object>} Featured source projections.
 */
export function buildFeedDetailFeaturedSources() {
  return FEATURED_SOURCE_HANDLES
    .map((handle) => getUserByHandle(handle))
    .filter(Boolean)
    .map((profile) => ({
      id: profile.id,
      displayName: profile.displayName,
      handle: profile.handle,
      initials: getFeedAuthorInitials(profile.displayName, profile.handle),
      bio: profile.bio,
    }));
}