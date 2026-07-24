import { useCallback, useEffect, useMemo, useState } from "react";

import { readClientAuthUser } from "@/application/auth/authSession";
import { getUserByHandle, normalizeUserHandle } from "@/repositories/user";
import { buildSecondaryMenuItems } from "@/components/menus/SecondaryOptionsMenu/secondaryMenuOptions";
import { fetchProfilePageByUserId, fetchProfilePageByHandle } from "../feature-data";

function isMongoObjectId(value) {
  return /^[a-f0-9]{24}$/i.test(String(value ?? "").trim());
}

export default function useProfileDerivedData({
  profileHandle,
  profileUserId,
  fallbackProfile,
  showFeedback,
}) {
  const authenticatedUser = readClientAuthUser();

  // The "/u/me" placeholder arrives without a handle. Resolve it from the
  // authenticated session instead of silently defaulting to mock data — if
  // the session hasn't hydrated yet, `normalizedHandle` stays null and the
  // page shows an explicit "resolving your session" state.
  const normalizedHandle = useMemo(() => {
    const explicit = normalizeUserHandle(profileHandle, fallbackProfile?.handle ?? undefined);
    if (explicit) return explicit;
    return normalizeUserHandle(authenticatedUser?.handle) ?? null;
  }, [profileHandle, fallbackProfile, authenticatedUser]);

  const hasResolvedIdentity = Boolean(normalizedHandle);

  const localProfile = useMemo(
    () => (normalizedHandle ? getUserByHandle(normalizedHandle, fallbackProfile) : null),
    [normalizedHandle, fallbackProfile]
  );
  const localBackendUserId = isMongoObjectId(localProfile?._id)
    ? localProfile._id
    : isMongoObjectId(localProfile?.id)
      ? localProfile.id
      : "";
  const explicitUserId = String(profileUserId ?? "").trim();
  const resolvedUserId = explicitUserId || localBackendUserId;
  const canLoadFromBackend = hasResolvedIdentity && Boolean(resolvedUserId || normalizedHandle);

  const [profile, setProfile] = useState(null);
  const [isProfileLoading, setIsProfileLoading] = useState(canLoadFromBackend);
  const [profileLoadError, setProfileLoadError] = useState(null);
  const [retryToken, setRetryToken] = useState(0);

  const retryProfileLoad = useCallback(() => {
    setRetryToken((token) => token + 1);
  }, []);

  useEffect(() => {
    if (!canLoadFromBackend) {
      setIsProfileLoading(false);
      setProfileLoadError(null);
      setProfile(hasResolvedIdentity ? localProfile : null);
    }
  }, [canLoadFromBackend, hasResolvedIdentity, localProfile]);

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
          // Do not mask a real backend failure with mock-derived data — the
          // page shows an explicit error/retry state instead.
          setProfileLoadError(error);
          setProfile(null);
          setIsProfileLoading(false);
          // eslint-disable-next-line no-console
          console.warn("Profile backend load failed", error);
        }
      });

    return () => {
      isActive = false;
    };
  }, [canLoadFromBackend, fallbackProfile, normalizedHandle, resolvedUserId, retryToken]);

  const authenticatedUserId = String(authenticatedUser?.id ?? authenticatedUser?._id ?? "").trim();
  const authenticatedHandle = normalizeUserHandle(authenticatedUser?.handle);
  const isOwnProfile = authenticatedUserId && resolvedUserId
    ? authenticatedUserId === resolvedUserId
    : Boolean(authenticatedHandle && authenticatedHandle === normalizedHandle);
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
    resolvedUserId,
    hasResolvedIdentity,
    isProfileLoading,
    profileLoadError,
    retryProfileLoad,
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