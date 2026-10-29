import { getExploreParaTiTopTrends } from "@/features/explore/repositories/explore.repository";
import { resolveUserByHandle } from "@/features/user/repositories/selectors";
import { getPostAuthorInitials } from "@/components/posts/postPage/avatar/renderPostAvatar";

const FEATURED_SOURCE_HANDLES = ["@BilbaoVigilante", "@SevillaMueve", "@RadioCosta"];

/**
 * Returns the standard trend items used in the PostDetailPanel aside.
 *
 * @returns {Array<Object>} Explore trend items.
 */
export function buildPostDetailAsideTrends() {
  return getExploreParaTiTopTrends();
}

/**
 * Resolves the featured source profiles shown in the PostDetailPanel aside.
 *
 * @returns {Array<Object>} Featured source projections.
 */
export function buildPostDetailFeaturedSources() {
  return FEATURED_SOURCE_HANDLES
    .map((handle) => resolveUserByHandle(handle, { allowFallback: true }))
    .filter(Boolean)
    .map((profile) => ({
      id: profile.id,
      displayName: profile.displayName,
      handle: profile.handle,
      initials: getPostAuthorInitials(profile.displayName, profile.handle),
      bio: profile.bio,
    }));
}
