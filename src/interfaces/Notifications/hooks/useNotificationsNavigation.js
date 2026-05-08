import { useCallback } from "react";

import { getProfileByHandle } from "../../../repositories/profile/selectors";
import useViewNavigationActions from "../../../hooks/useViewNavigationActions";

/**
 * Builds navigation handlers for the Notifications interface.
 *
 * Profile openings are resolved through the profile repository before leaving
 * the page, ensuring notifications never navigate with stale or invented profile
 * payloads. The current notification snapshot is remembered before any
 * cross-view navigation.
 *
 * @param {Object} options - Navigation dependencies.
 * @param {Function} options.rememberSnapshot - Persists current view state.
 * @param {import("react").MutableRefObject<boolean>} options.didRememberRef - Shared remember guard.
 * @param {Function} options.onNavigateSection - Global section navigation callback.
 * @param {Function} options.onRequestAddNews - Global add-news callback.
 * @param {Function} options.onLogout - Logout callback.
 * @param {Function} options.onSubmitGlobalSearch - Global search callback.
 * @param {Function} options.onOpenProfile - Profile navigation callback.
 * @returns {Object} Navigation handlers consumed by Notifications UI parts.
 */
export default function useNotificationsNavigation({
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

      // Resolve through the canonical profile repository before leaving the
      // page; notification payloads are projections and should not become source
      // of truth for profile identity.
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
