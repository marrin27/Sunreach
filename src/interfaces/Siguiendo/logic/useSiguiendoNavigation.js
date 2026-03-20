import { useCallback } from "react";

import { getProfileByHandle } from "../../../shared/data/repositories/profileRepository";
import useProfileNavigation from "../../../shared/hooks/useProfileNavigation";
import useViewNavigationActions from "../../../shared/hooks/useViewNavigationActions";

export default function useSiguiendoNavigation({
  rememberFollowingState,
  didRememberRef,
  onNavigateSection,
  onRequestAddNews,
  onLogout,
  onSubmitGlobalSearch,
  onOpenProfile,
}) {
  const { handleNavigate, handleAddNews, handleLogout, handleAsideSearchSubmit } =
    useViewNavigationActions({
      rememberState: rememberFollowingState,
      didRememberRef,
      onNavigateSection,
      onRequestAddNews,
      onLogout,
      onSubmitGlobalSearch,
      originView: "following",
      originSection: "Siguiendo",
    });

  const openProfile = useProfileNavigation({
    onOpenProfile,
    rememberState: rememberFollowingState,
    originView: "following",
    originSection: "Siguiendo",
    markRememberedRef: didRememberRef,
  });

  const handleOpenProfile = useCallback(
    (profile) => {
      if (!profile) return;
      const resolvedProfile = getProfileByHandle(profile.handle, profile) ?? profile;
      openProfile({
        id: resolvedProfile.id ?? resolvedProfile.handle ?? profile.id,
        displayName: resolvedProfile.displayName,
        handle: resolvedProfile.handle,
      });
    },
    [openProfile]
  );

  return {
    handleNavigate,
    handleAddNews,
    handleLogout,
    handleAsideSearchSubmit,
    handleOpenProfile,
  };
}
