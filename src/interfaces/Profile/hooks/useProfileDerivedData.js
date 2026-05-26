import { useEffect, useMemo, useState } from "react";

import { CURRENT_PROFILE_HANDLE } from "@/repositories/profile/currentUser";
import { readClientAuthUser } from "@/application/auth/authSession";
import { getProfileByHandle } from "../../../repositories/profile/selectors";
import { normalizeProfileHandle } from "../../../repositories/profile/normalizers";
import { buildSecondaryMenuItems } from "@/components/menus/SecondaryOptionsMenu/secondaryMenuOptions";
import { fetchProfilePageByUserId } from "../feature-data";

function isMongoObjectId(value) {
  return /^[a-f0-9]{24}$/i.test(String(value ?? "").trim());
}

/**
 * Builds repository-backed profile data and derived display values.
 *
 * The hook centralizes profile lookup, current-user detection, menu hydration,
 * tag presence, and reputation formatting so the page component stays focused on
 * layout composition.
 *
 * @param {Object} options - Derived data inputs.
 * @param {string} options.profileHandle - Route profile handle.
 * @param {Object} [options.fallbackProfile] - Fallback profile projection.
 * @param {Function} options.showFeedback - Feedback dispatcher for menu actions.
 * @returns {Object} Profile entity plus derived flags, menu items, and reputation values.
 */
export default function useProfileDerivedData({
  profileHandle,
  profileUserId,
  fallbackProfile,
  showFeedback,
}) {
  const normalizedHandle = useMemo(
    () => normalizeProfileHandle(profileHandle, fallbackProfile?.handle ?? CURRENT_PROFILE_HANDLE),
    [profileHandle, fallbackProfile]
  );

  // Profiles are always resolved through the canonical profile repository; the
  // fallback only covers transient route state while the repository is consulted.
  const localProfile = useMemo(
    () => getProfileByHandle(normalizedHandle, fallbackProfile),
    [normalizedHandle, fallbackProfile]
  );
  const localBackendUserId = isMongoObjectId(localProfile?._id)
    ? localProfile._id
    : isMongoObjectId(localProfile?.id)
      ? localProfile.id
      : "";
  const explicitProfileUserId = String(profileUserId ?? "").trim();
  const resolvedProfileUserId = explicitProfileUserId || localBackendUserId;
  const [profile, setProfile] = useState(() =>
    resolvedProfileUserId ? null : localProfile
  );
  const [isProfileLoading, setIsProfileLoading] = useState(Boolean(resolvedProfileUserId));
  const [profileLoadError, setProfileLoadError] = useState(null);

  useEffect(() => {
    if (!resolvedProfileUserId) {
      setIsProfileLoading(false);
      setProfileLoadError(null);
      setProfile(localProfile);
    }
  }, [localProfile, resolvedProfileUserId]);

  useEffect(() => {
    if (!resolvedProfileUserId) {
      return undefined;
    }

    let isActive = true;
    setIsProfileLoading(true);
    setProfileLoadError(null);

    fetchProfilePageByUserId(resolvedProfileUserId, {
      ...fallbackProfile,
      handle: normalizedHandle ?? fallbackProfile?.handle,
    })
      .then((backendProfile) => {
        if (isActive) {
          setProfile(backendProfile);
          setIsProfileLoading(false);
        }
      })
      .catch((error) => {
        if (isActive) {
          setProfileLoadError(error);
          setProfile(localProfile);
          setIsProfileLoading(false);
          // eslint-disable-next-line no-console
          console.warn("Profile backend load failed", error);
        }
      });

    return () => {
      isActive = false;
    };
  }, [fallbackProfile, localProfile, normalizedHandle, resolvedProfileUserId]);

  const authenticatedUser = readClientAuthUser();
  const authenticatedUserId = String(authenticatedUser?.id ?? authenticatedUser?._id ?? "").trim();
  const authenticatedHandle = normalizeProfileHandle(authenticatedUser?.handle);
  const isOwnProfile = authenticatedUserId && resolvedProfileUserId
    ? authenticatedUserId === resolvedProfileUserId
    : authenticatedHandle
      ? authenticatedHandle === normalizedHandle
      : normalizedHandle === normalizeProfileHandle(CURRENT_PROFILE_HANDLE);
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
  // Reputation is stored on a 0..120 project scale but the header renders a
  // percentage-like visual value, so both raw and normalized forms are exposed.
  const reputationFrac = Math.min(1, Math.max(0, reputationValue / 120));
  const reputationPercent = `${Math.round(reputationFrac * 100)}%`;

  return {
    normalizedHandle,
    resolvedProfileUserId,
    isProfileLoading,
    profileLoadError,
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
