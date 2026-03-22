import { useMemo } from "react";

import { CURRENT_PROFILE_HANDLE } from "../../../shared/domain/profiles";
import { getProfileByHandle } from "../../../shared/repositories/profile/selectors";
import { normalizeProfileHandle } from "../../../shared/repositories/profile/normalizers";
import { buildSecondaryMenuItems } from "../../../components/feeds/secondaryMenuOptions";

export default function useProfileDerivedData({
  profileHandle,
  fallbackProfile,
  showFeedback,
}) {
  const normalizedHandle = useMemo(
    () => normalizeProfileHandle(profileHandle, fallbackProfile?.handle ?? CURRENT_PROFILE_HANDLE),
    [profileHandle, fallbackProfile]
  );

  const profile = useMemo(
    () => getProfileByHandle(normalizedHandle, fallbackProfile),
    [normalizedHandle, fallbackProfile]
  );

  const isOwnProfile = normalizedHandle === normalizeProfileHandle(CURRENT_PROFILE_HANDLE);
  const profileDisplayName = profile?.displayName ?? "este perfil";
  const profileInitialFollowing = profile?.isFollowing ?? false;
  const profileNotificationsEnabled = profile?.notificationsEnabled ?? false;
  const profileTags = Array.isArray(profile?.tags) ? profile.tags : [];
  const hasProfileTags = profileTags.length > 0;

  const profileMenuItems = useMemo(
    () =>
      buildSecondaryMenuItems({
        contentLabel: "perfil",
        authorLabel: profileDisplayName,
        onClose: () => {},
      }).map((item) => ({
        ...item,
        onClick: () => showFeedback({ message: `${item.label}.` }),
      })),
    [profileDisplayName, showFeedback]
  );

  const reputationValue = Math.min(120, Math.max(0, Number(profile?.reputation ?? 0)));
  const reputationFrac = Math.min(1, Math.max(0, reputationValue / 120));
  const reputationPercent = `${Math.round(reputationFrac * 100)}%`;

  return {
    normalizedHandle,
    profile,
    isOwnProfile,
    profileDisplayName,
    profileInitialFollowing,
    profileNotificationsEnabled,
    profileTags,
    hasProfileTags,
    profileMenuItems,
    reputationValue,
    reputationFrac,
    reputationPercent,
  };
}
