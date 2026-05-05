import { useCallback } from "react";

import { getProfileByHandle } from "../../../repositories/profile/selectors";
import useProfileNavigation from "../../../hooks/useProfileNavigation";
import useViewNavigationActions from "../../../hooks/useViewNavigationActions";

export default function useFollowingNavigation({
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
