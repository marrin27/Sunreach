import { useCallback, useEffect, useMemo, useState } from "react";

import { useAuthenticatedUser } from "@/application/auth/useAuthenticatedUser";
import { resolveUserByHandle, normalizeUserHandle } from "@/features/user/repositories";
import { buildSecondaryMenuItems } from "@/components/menus/SecondaryOptionsMenu/secondaryMenuOptions";
import { fetchProfilePage } from "../feature-data";

function isMongoObjectId(value) {
  return /^[a-f0-9]{24}$/i.test(String(value ?? "").trim());
}

/**
 * Resolves Profile page identity and derives the complete profile read model.
 *
 * The hook combines route/query identity, local fallback projections, and a
 * backend profile load. It also derives ownership, reputation, tags, menu items,
 * loading/error state, and retry behavior for the Profile page and its header.
 *
 * @param {Object} options Hook inputs.
 * @param {string|null} options.profileHandle Public profile handle.
 * @param {string|null} options.profileUserId Backend user id, when available.
 * @param {Object|null} options.fallbackProfile Route-provided fallback projection.
 * @param {Function} options.showFeedback Feedback dispatcher.
 * @returns {Object} Resolved identity and profile-derived page state.
 */
export default function useProfileDerivedData({
  profileHandle,
  profileUserId,
  fallbackProfile,
  showFeedback,
}) {
  const authenticatedUser = useAuthenticatedUser();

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
    () => (normalizedHandle ? resolveUserByHandle(normalizedHandle, { allowFallback: true, fallbackUser: fallbackProfile }) : null),
    [normalizedHandle, fallbackProfile]
  );
  const localBackendUserId = isMongoObjectId(localProfile?._id)
    ? localProfile._id
    : isMongoObjectId(localProfile?.id)
      ? localProfile.id
      : "";
  const explicitUserId = isMongoObjectId(profileUserId) ? String(profileUserId).trim() : "";
  const resolvedUserId = explicitUserId || localBackendUserId;
  const identifier = resolvedUserId || normalizedHandle;
  const canLoadFromBackend = hasResolvedIdentity && Boolean(identifier);

  const [backendProfile, setBackendProfile] = useState(null);
  const [isProfileLoading, setIsProfileLoading] = useState(canLoadFromBackend);
  const [profileLoadError, setProfileLoadError] = useState(null);
  const [retryToken, setRetryToken] = useState(0);

  // Derive the displayed profile synchronously when no backend load is needed,
  // instead of syncing localProfile into state via an effect (avoids an extra
  // render cycle and the ProfileUnavailableState flicker on first commit).
  const profile = canLoadFromBackend
    ? backendProfile
    : (hasResolvedIdentity ? localProfile : null);

  useEffect(() => {
    if (!canLoadFromBackend) {
      setIsProfileLoading(false);
      setProfileLoadError(null);
    }
  }, [canLoadFromBackend]);

  const retryProfileLoad = useCallback(() => {
    setRetryToken((token) => token + 1);
  }, []);

  useEffect(() => {
    if (!canLoadFromBackend) {
      return undefined;
    }

    let isActive = true;
    setIsProfileLoading(true);
    setBackendProfile(null);
    setProfileLoadError(null);

    const fallback = {
      ...(fallbackProfile ?? {}),
      handle: normalizedHandle ?? fallbackProfile?.handle,
    };

    const loadProfile = fetchProfilePage(identifier, fallback);

    loadProfile
      .then((backendUser) => {
        if (isActive) {
          setBackendProfile(backendUser);
          setIsProfileLoading(false);
        }
      })
      .catch((error) => {
        if (isActive) {
          // Do not mask a real backend failure with mock-derived data — the
          // page shows an explicit error/retry state instead.
          setProfileLoadError(error);
          setBackendProfile(null);
          setIsProfileLoading(false);
          // eslint-disable-next-line no-console
          console.warn("Profile backend load failed", error);
        }
      });

    return () => {
      isActive = false;
    };
  }, [identifier, canLoadFromBackend, fallbackProfile, normalizedHandle, retryToken]);

  const authenticatedUserId = String(authenticatedUser?.id ?? authenticatedUser?._id ?? "").trim();
  const authenticatedHandle = normalizeUserHandle(authenticatedUser?.handle);
  const isOwnProfile = authenticatedUserId && resolvedUserId
    ? authenticatedUserId === resolvedUserId
    : Boolean(authenticatedHandle && authenticatedHandle === normalizedHandle);
  const profileDisplayName = profile?.displayName ?? "This profile";
  const profileInitialFollowing = profile?.isFollowing ?? false;
  const profileNotificationsEnabled = profile?.notificationsEnabled ?? false;
  const profileTags = Array.isArray(profile?.tags) ? profile.tags : [];
  const hasProfileTags = profileTags.length > 0;

  const profileMenuItems = useMemo(
    () =>
      buildSecondaryMenuItems({
        contentLabel: "profile",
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