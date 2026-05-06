import { useCallback } from "react";

import { getProfileByHandle } from "../../../repositories/profile/selectors";
import useProfileNavigation from "../../../hooks/useProfileNavigation";
import useViewNavigationActions from "../../../hooks/useViewNavigationActions";

/**
 * Creates navigation callbacks for the Following interface.
 *
 * Profile opens are resolved through the profile repository before navigation so
 * the destination receives canonical profile identity data.
 *
 * @param {object} params
 * @param {Function} params.rememberFollowingState Following view snapshot
 * callback.
 * @param {{ current: boolean }} params.didRememberRef Snapshot guard ref.
 * @param {Function} params.onNavigateSection App-level section navigation.
 * @param {Function} params.onRequestAddNews App-level composer request.
 * @param {Function} params.onLogout App-level logout callback.
 * @param {Function} params.onSubmitGlobalSearch Global search callback.
 * @param {Function} params.onOpenProfile App-level profile navigation.
 * @returns {object} Navigation handlers for the page, aside, and profiles.
 */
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
