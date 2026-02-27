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

export function mapSecondaryActions(menuItems = []) {
  if (!Array.isArray(menuItems)) {
    return [];
  }

  return menuItems
    .filter((item) => item?.label && typeof item?.onClick === "function")
    .map((item) => ({
      id: item.id ?? item.label,
      label: item.label,
      onClick: item.onClick,
      icon: item.icon,
    }));
}
