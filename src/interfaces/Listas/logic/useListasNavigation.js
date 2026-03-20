import { useCallback } from "react";

import { getProfileByHandle } from "../../../shared/data/repositories/profileRepository";
import useViewNavigationActions from "../../../shared/hooks/useViewNavigationActions";

export default function useListasNavigation({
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
