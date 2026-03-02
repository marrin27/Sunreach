import { getExploreParaTiTopTrends } from "../../../../shared/data/explore";

export function buildProfileAsideTrends() {
  return getExploreParaTiTopTrends();
}

export function mapRelatedProfiles(profile) {
  if (!Array.isArray(profile?.recommendedProfiles)) {
    return [];
  }

  return profile.recommendedProfiles.filter(Boolean);
}
