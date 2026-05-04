import { getExploreParaTiTopTrends } from "../../../../features/explore/repositories/exploreRepository";

export function buildProfileAsideTrends() {
  return getExploreParaTiTopTrends();
}

export function mapRelatedProfiles(profile) {
  if (!Array.isArray(profile?.recommendedProfiles)) {
    return [];
  }

  return profile.recommendedProfiles.filter(Boolean);
}
