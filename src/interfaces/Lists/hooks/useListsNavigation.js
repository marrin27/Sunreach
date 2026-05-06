import { useCallback } from "react";

import { getProfileByHandle } from "../../../repositories/profile/selectors";
import useViewNavigationActions from "../../../hooks/useViewNavigationActions";

/**
 * Creates navigation callbacks for the Lists interface.
 *
 * Profile navigation resolves handles through the profile repository before
 * leaving Lists. That preserves the backend identity contract and stores the
 * active list id in the route snapshot so the user can return to the same
 * detail context.
 *
 * @param {object} params
 * @param {(payload?: object) => object} params.rememberSnapshot Persists and
 * returns the current Lists view snapshot.
 * @param {{ current: boolean }} params.didRememberRef Tracks whether the current
 * transition already stored a snapshot.
 * @param {Function} params.onNavigateSection App-level section navigation
 * callback.
 * @param {Function} params.onRequestAddNews App-level composer request
 * callback.
 * @param {Function} params.onLogout App-level logout callback.
 * @param {Function} params.onOpenProfile App-level profile navigation callback.
 * @param {object|null} params.activeList Current list detail, if any.
 * @returns {object} Stable navigation handlers for sidebar, composer, logout,
 * and profile opens.
 */
export default function useListsNavigation({
  rememberSnapshot,
  didRememberRef,
  onNavigateSection,
  onRequestAddNews,
  onLogout,
  onOpenProfile,
  activeList,
}) {
  const { handleNavigate, handleAddNews, handleLogout } = useViewNavigationActions({
    rememberState: rememberSnapshot,
    didRememberRef,
    onNavigateSection,
    onRequestAddNews,
    onLogout,
    originView: "lists",
    originSection: "Listas",
  });

  const handleOpenProfile = useCallback(
    (profileData) => {
      if (!profileData) return;
      const resolvedProfile = getProfileByHandle(profileData.handle, profileData) ?? profileData;
      const snapshot = rememberSnapshot();
      didRememberRef.current = true;
      onOpenProfile?.(
        {
          id: resolvedProfile.id ?? resolvedProfile.handle ?? profileData.id,
          displayName: resolvedProfile.displayName,
          handle: resolvedProfile.handle,
        },
        {
          originView: "lists",
          originSection: "Listas",
          stateSnapshot: snapshot,
          activeListId: activeList?.id ?? null,
        }
      );
    },
    [activeList?.id, didRememberRef, onOpenProfile, rememberSnapshot]
  );

  return {
    handleNavigate,
    handleAddNews,
    handleLogout,
    handleOpenProfile,
  };
}
