import { useEffect, useMemo, useState } from "react";

import { CURRENT_USER_HANDLE } from "@/repositories/user/currentUser";
import { readClientAuthUser } from "@/application/auth/authSession";
import { getUserByHandle, normalizeUserHandle } from "@/repositories/user";
import { buildSecondaryMenuItems } from "@/components/menus/SecondaryOptionsMenu/secondaryMenuOptions";
import { fetchProfilePageByUserId, fetchProfilePageByHandle } from "../feature-data";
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
    () => normalizeUserHandle(profileHandle, fallbackProfile?.handle ?? CURRENT_USER_HANDLE),
    [profileHandle, fallbackProfile]
  );

  // Users are always resolved through the canonical user repository; the
  // fallback only covers transient route state while the repository is consulted.
  const localProfile = useMemo(
    () => getUserByHandle(normalizedHandle, fallbackProfile),
    [normalizedHandle, fallbackProfile]
  );
  const localBackendUserId = isMongoObjectId(localProfile?._id)
    ? localProfile._id
    : isMongoObjectId(localProfile?.id)
      ? localProfile.id
      : "";
  const explicitUserId = String(profileUserId ?? "").trim();
  const resolvedUserId = explicitUserId || localBackendUserId;
  // A resolved handle can always be looked up via `/users/by-handle`, so the
  // backend fetch only needs a handle or an explicit id — never both.
  const canLoadFromBackend = Boolean(resolvedUserId || normalizedHandle);
  const [profile, setProfile] = useState(() =>
    canLoadFromBackend ? null : localProfile
  );
  const [isProfileLoading, setIsProfileLoading] = useState(canLoadFromBackend);
  const [profileLoadError, setProfileLoadError] = useState(null);

  useEffect(() => {
    if (!canLoadFromBackend) {
      setIsProfileLoading(false);
      setProfileLoadError(null);
      setProfile(localProfile);
    }
  }, [canLoadFromBackend, localProfile]);

  useEffect(() => {
    if (!canLoadFromBackend) {
      return undefined;
    }

    let isActive = true;
    setIsProfileLoading(true);
    setProfileLoadError(null);

    const fallback = {
      ...(fallbackProfile ?? {}),
      handle: normalizedHandle ?? fallbackProfile?.handle,
    };

    const loadProfile = resolvedUserId
      ? fetchProfilePageByUserId(resolvedUserId, fallback)
      : fetchProfilePageByHandle(normalizedHandle, fallback);

    loadProfile
      .then((backendUser) => {
        if (isActive) {
          setProfile(backendUser);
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
  }, [canLoadFromBackend, fallbackProfile, localProfile, normalizedHandle, resolvedUserId]);

  const authenticatedUser = readClientAuthUser();
  const authenticatedUserId = String(authenticatedUser?.id ?? authenticatedUser?._id ?? "").trim();
  const authenticatedHandle = normalizeUserHandle(authenticatedUser?.handle);
  const isOwnProfile = authenticatedUserId && resolvedUserId
    ? authenticatedUserId === resolvedUserId
    : authenticatedHandle
      ? authenticatedHandle === normalizedHandle
      : normalizedHandle === normalizeUserHandle(CURRENT_USER_HANDLE);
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
    resolvedUserId,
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
