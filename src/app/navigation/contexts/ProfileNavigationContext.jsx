import { createContext, useCallback, useContext, useMemo, useState } from "react";

import { CURRENT_PROFILE_HANDLE } from "../../../shared/domain/profiles";
import {
  findProfileById,
  getAllProfiles,
  getProfileByHandle,
} from "../../../shared/repositories/profile/selectors";
import { normalizeProfileHandle } from "../../../shared/repositories/profile/normalizers";

const ProfileNavigationContext = createContext(null);

export function resolveProfileHandleForNavigation(profileInput) {
  if (!profileInput || typeof profileInput !== "object") {
    return null;
  }

  const normalizedFromHandle = normalizeProfileHandle(profileInput.handle);
  if (normalizedFromHandle) {
    return normalizedFromHandle;
  }

  const profileFromId = findProfileById(profileInput.id);
  const normalizedFromId = normalizeProfileHandle(profileFromId?.handle);
  if (normalizedFromId) {
    return normalizedFromId;
  }

  const normalizedDisplayName = String(profileInput.displayName ?? "")
    .trim()
    .toLowerCase();

  if (!normalizedDisplayName) {
    return null;
  }

  const profileFromDisplayName = getAllProfiles().find(
    (profile) => String(profile?.displayName ?? "").trim().toLowerCase() === normalizedDisplayName
  );

  return normalizeProfileHandle(profileFromDisplayName?.handle);
}

export function useProfileNavigationController({
  activeSection,
  activeTrendId,
  setActiveSection,
  setActiveTrendId,
  setPendingSearchQuery,
  rememberViewState,
  getViewState,
  resolveViewFallback,
}) {
  const [activeProfileHandle, setActiveProfileHandle] = useState(null);
  const [profileFallbackData, setProfileFallbackData] = useState(null);
  const [profileReturnInfo, setProfileReturnInfo] = useState(null);

  const resetProfileNavigation = useCallback(() => {
    setActiveProfileHandle(null);
    setProfileFallbackData(null);
    setProfileReturnInfo(null);
  }, []);

  const openOwnProfile = useCallback(() => {
    const normalizedCurrent = normalizeProfileHandle(CURRENT_PROFILE_HANDLE);
    setActiveSection("Perfil");
    setActiveTrendId(null);
    setActiveProfileHandle(normalizedCurrent);
    setProfileFallbackData(getProfileByHandle(normalizedCurrent));
    setProfileReturnInfo(null);
  }, [setActiveSection, setActiveTrendId]);

  const hydrateProfileRoute = useCallback(
    (profileHandle) => {
      const normalized = normalizeProfileHandle(
        profileHandle,
        CURRENT_PROFILE_HANDLE
      );
      setActiveSection("Perfil");
      setActiveTrendId(null);
      setActiveProfileHandle(normalized);
      setProfileFallbackData(getProfileByHandle(normalized));
      setProfileReturnInfo(null);
    },
    [setActiveSection, setActiveTrendId]
  );

  const openProfile = useCallback(
    (profileInput, options = {}) => {
      if (!profileInput) {
        return;
      }

      const normalized =
        resolveProfileHandleForNavigation(profileInput) ?? normalizeProfileHandle(CURRENT_PROFILE_HANDLE);
      if (!normalized) {
        return;
      }

      const {
        originView,
        originSection,
        stateSnapshot,
        originProfileHandle,
        searchQuery,
      } = options;

      const resolvedOriginSection =
        typeof originSection === "string" && originSection.trim()
          ? originSection
          : activeSection;

      const fallbackOriginViewId = (() => {
        if (resolvedOriginSection === "Explorar") {
          return activeTrendId ? `trend-${activeTrendId}` : "explore";
        }

        if (resolvedOriginSection === "Historial") {
          return "history";
        }

        if (resolvedOriginSection === "Notificaciones") {
          return "notifications";
        }

        if (resolvedOriginSection === "Siguiendo") {
          return "following";
        }

        if (resolvedOriginSection === "Listas") {
          return "lists";
        }

        if (resolvedOriginSection === "Perfil") {
          const profileHandle = normalizeProfileHandle(
            activeProfileHandle ?? CURRENT_PROFILE_HANDLE,
            CURRENT_PROFILE_HANDLE
          );
          return profileHandle ? `profile:${profileHandle}` : "profile";
        }

        return "home";
      })();

      const resolvedOriginViewId = originView ?? fallbackOriginViewId;

      if (resolvedOriginViewId && stateSnapshot) {
        rememberViewState(resolvedOriginViewId, stateSnapshot);
      }

      const resolvedOriginProfileHandle =
        resolvedOriginSection === "Perfil"
          ? normalizeProfileHandle(
              originProfileHandle ??
                activeProfileHandle ??
                resolvedOriginViewId?.replace("profile:", "") ??
                CURRENT_PROFILE_HANDLE
            )
          : null;

      setProfileReturnInfo({
        originSection: resolvedOriginSection,
        originViewId: resolvedOriginViewId,
        profileHandle: resolvedOriginProfileHandle,
        searchQuery: searchQuery ?? stateSnapshot?.searchQuery ?? null,
        stateSnapshot: stateSnapshot ?? null,
      });

      setActiveSection("Perfil");
      setActiveTrendId(null);
      setActiveProfileHandle(normalized);
      setProfileFallbackData(profileInput);
    },
    [
      activeProfileHandle,
      activeSection,
      activeTrendId,
      rememberViewState,
      setActiveSection,
      setActiveTrendId,
    ]
  );

  const closeProfile = useCallback(() => {
    const returnViewId = profileReturnInfo?.originViewId;
    const returnSection = profileReturnInfo?.originSection;
    const returnHandle = profileReturnInfo?.profileHandle;

    const resolvedViewState =
      profileReturnInfo?.stateSnapshot ??
      (returnViewId
        ? getViewState(returnViewId, resolveViewFallback(returnViewId))
        : null);

    if (returnViewId?.startsWith("profile:") || (returnSection === "Perfil" && returnHandle)) {
      const resolvedHandle =
        returnHandle ?? returnViewId?.replace("profile:", "") ?? null;
      if (resolvedHandle) {
        setActiveTrendId(null);
        setActiveSection("Perfil");
        setActiveProfileHandle(resolvedHandle);
        setProfileFallbackData(getProfileByHandle(resolvedHandle));
        setProfileReturnInfo(null);
        return;
      }
    }

    setActiveProfileHandle(null);
    setProfileFallbackData(null);

    if (returnViewId?.startsWith("trend-")) {
      setActiveSection("Explorar");
      setActiveTrendId(returnViewId.replace("trend-", ""));
      setPendingSearchQuery(null);
      setProfileReturnInfo(null);
      return;
    }

    if (returnViewId === "explore-search") {
      setActiveSection("Explorar");
      setActiveTrendId(null);
      setPendingSearchQuery(
        profileReturnInfo?.searchQuery ?? resolvedViewState?.searchQuery ?? null
      );
      setProfileReturnInfo(null);
      return;
    }

    if (returnViewId === "explore") {
      setActiveSection("Explorar");
      setActiveTrendId(null);
      setPendingSearchQuery(null);
      setProfileReturnInfo(null);
      return;
    }

    if (returnViewId === "history") {
      setActiveSection("Historial");
      setActiveTrendId(null);
      setProfileReturnInfo(null);
      return;
    }

    if (returnViewId === "notifications") {
      setActiveSection("Notificaciones");
      setActiveTrendId(null);
      setProfileReturnInfo(null);
      return;
    }

    if (returnViewId === "following") {
      setActiveSection("Siguiendo");
      setActiveTrendId(null);
      setProfileReturnInfo(null);
      return;
    }

    if (returnViewId === "lists") {
      setActiveSection("Listas");
      setActiveTrendId(null);
      setProfileReturnInfo(null);
      return;
    }

    if (returnSection) {
      setActiveSection(returnSection);
    } else {
      setActiveSection("Inicio");
    }

    setActiveTrendId(null);
    setProfileReturnInfo(null);
  }, [
    getViewState,
    profileReturnInfo,
    resolveViewFallback,
    setActiveSection,
    setActiveTrendId,
    setPendingSearchQuery,
  ]);

  return useMemo(
    () => ({
      activeProfileHandle,
      profileFallbackData,
      profileReturnInfo,
      openOwnProfile,
      openProfile,
      closeProfile,
      resetProfileNavigation,
      hydrateProfileRoute,
    }),
    [
      activeProfileHandle,
      closeProfile,
      openOwnProfile,
      openProfile,
      profileFallbackData,
      profileReturnInfo,
      resetProfileNavigation,
      hydrateProfileRoute,
    ]
  );
}

export function ProfileNavigationProvider({ value, children }) {
  return (
    <ProfileNavigationContext.Provider value={value}>
      {children}
    </ProfileNavigationContext.Provider>
  );
}

export function useProfileNavigation() {
  const context = useContext(ProfileNavigationContext);

  if (!context) {
    throw new Error("useProfileNavigation debe usarse dentro de ProfileNavigationProvider");
  }

  return context;
}

export default ProfileNavigationContext;
