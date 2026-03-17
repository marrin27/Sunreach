import { useCallback } from "react";

import { CURRENT_PROFILE_HANDLE, getProfileByHandle } from "../../shared/data/profiles";
import useProfileNavigation from "../../shared/hooks/useProfileNavigation";
import { useAppShell } from "../../shared/contexts/AppShellContext";

function logProfileDebug(step, payload) {
  if (process.env.NODE_ENV === "production") return;
  console.log("[viewport-debug][profile] " + step, payload);
}

export default function useProfileController({
  normalizedHandle,
  profile,
  fallbackProfile,
  rememberProfileState,
  didRememberRef,
}) {
  const {
    onNavigateSection,
    onLogout,
    onOpenProfile,
    onCloseProfile,
    isProfileNavActive,
    onRequestAddNews,
    onPrefillExploreSearch,
    onSubmitGlobalSearch,
  } = useAppShell();

  const handleProfileOpen = useProfileNavigation({
    onOpenProfile,
    rememberState: rememberProfileState,
    originView: `profile:${normalizedHandle}`,
    originSection: "Perfil",
    markRememberedRef: didRememberRef,
  });

  const handleNavigate = useCallback(
    (label) => {
      if (label === "Perfil") {
        const currentProfileData = getProfileByHandle(CURRENT_PROFILE_HANDLE, profile);
        handleProfileOpen({
          handle: CURRENT_PROFILE_HANDLE,
          displayName: currentProfileData?.displayName ?? "Agencia Global",
          initials: currentProfileData?.initials ?? "AG",
          avatarUrl: currentProfileData?.avatarUrl ?? null,
        });
        return;
      }

      rememberProfileState();
      didRememberRef.current = true;
      onNavigateSection?.(label);
    },
    [rememberProfileState, didRememberRef, onNavigateSection, profile, handleProfileOpen]
  );

  const handleAddNews = useCallback((options = {}) => {
    const snapshot = rememberProfileState();
    didRememberRef.current = true;
    onRequestAddNews?.({
      originView: `profile:${normalizedHandle}`,
      originSection: "Perfil",
      stateSnapshot: snapshot,
      originProfileHandle: normalizedHandle,
      originProfileFallback: profile ?? fallbackProfile ?? null,
      presetPost: options?.presetPost ?? null,
    });
  }, [didRememberRef, fallbackProfile, normalizedHandle, onRequestAddNews, profile, rememberProfileState]);

  const handleAsideSearchSubmit = useCallback(
    (query) => {
      const snapshot = rememberProfileState();
      didRememberRef.current = true;
      onSubmitGlobalSearch?.(query, {
        originView: `profile:${normalizedHandle}`,
        originSection: "Perfil",
        stateSnapshot: snapshot,
        originProfileHandle: normalizedHandle,
        originProfileFallback: profile ?? fallbackProfile ?? null,
      });
    },
    [rememberProfileState, didRememberRef, onSubmitGlobalSearch, normalizedHandle, profile, fallbackProfile]
  );

  const handleHeaderSearch = useCallback(() => {
    const profileHandle = profile?.handle ?? normalizedHandle;
    if (!profileHandle) {
      return;
    }

    const searchQuery = `\\from:${profileHandle}`;
    const snapshot = rememberProfileState();
    didRememberRef.current = true;

    logProfileDebug("header-search", {
      normalizedHandle,
      profileHandle,
      searchQuery,
    });

    onPrefillExploreSearch?.(searchQuery, {
      originView: `profile:${normalizedHandle}`,
      originSection: "Perfil",
      stateSnapshot: snapshot,
      originProfileHandle: normalizedHandle,
      originProfileFallback: profile ?? fallbackProfile ?? null,
    });
  }, [didRememberRef, fallbackProfile, normalizedHandle, onPrefillExploreSearch, profile, rememberProfileState]);

  return {
    onLogout,
    onCloseProfile,
    isProfileNavActive,
    onRequestAddNews,
    onPrefillExploreSearch,
    onSubmitGlobalSearch,
    handleProfileOpen,
    handleNavigate,
    handleAddNews,
    handleAsideSearchSubmit,
    handleHeaderSearch,
  };
}
