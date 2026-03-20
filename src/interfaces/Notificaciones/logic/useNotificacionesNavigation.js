import { useCallback } from "react";

import { getProfileByHandle } from "../../../shared/data/repositories/profileRepository";
import useViewNavigationActions from "../../../shared/hooks/useViewNavigationActions";

export default function useNotificacionesNavigation({
  rememberSnapshot,
  didRememberRef,
  onNavigateSection,
  onRequestAddNews,
  onLogout,
  onSubmitGlobalSearch,
  onOpenProfile,
}) {
  const {
    handleNavigate,
    handleAddNews,
    handleLogout,
    handleAsideSearchSubmit,
    markRemembered,
  } = useViewNavigationActions({
    rememberState: rememberSnapshot,
    didRememberRef,
    onNavigateSection,
    onRequestAddNews,
    onLogout,
    onSubmitGlobalSearch,
    originView: "notifications",
    originSection: "Notificaciones",
  });

  const handleOpenProfile = useCallback(
    (event, profile) => {
      event?.stopPropagation?.();
      if (!profile) {
        return;
      }

      const resolvedProfile = getProfileByHandle(profile.handle, profile) ?? profile;
      const snapshot = rememberSnapshot();
      markRemembered();

      onOpenProfile?.(
        {
          id: resolvedProfile.handle ?? resolvedProfile.id ?? resolvedProfile.displayName,
          displayName: resolvedProfile.displayName,
          handle: resolvedProfile.handle,
        },
        {
          originView: "notifications",
          originSection: "Notificaciones",
          stateSnapshot: snapshot,
          originProfileHandle: resolvedProfile.handle,
        }
      );
    },
    [markRemembered, onOpenProfile, rememberSnapshot]
  );

  return {
    handleNavigate,
    handleAddNews,
    handleLogout,
    handleAsideSearchSubmit,
    handleOpenProfile,
  };
}
