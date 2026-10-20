import { useCallback } from "react";

import { useAppShell } from "@/application/appShell/context/AppShellContext";
import useProfileNavigation from "@/hooks/useProfileNavigation";
import useViewNavigationActions from "@/hooks/useViewNavigationActions";

/**
 * Builds shell navigation handlers for the Profile interface.
 *
 * All outgoing actions persist profile state first so returning to a profile can
 * restore tab and scroll position. Profile-to-profile navigation reuses the
 * shared profile navigation hook to keep return metadata consistent.
 *
 * @param {Object} options - Navigation inputs.
 * @param {string} options.normalizedHandle - Canonical profile handle.
 * @param {Object|null} options.profile - Current profile entity.
 * @param {Object} [options.fallbackProfile] - Fallback profile projection.
 * @param {Function} options.rememberProfileState - Profile state persistence callback.
 * @param {import("react").MutableRefObject<boolean>} options.didRememberRef - Remember guard.
 * @returns {Object} View navigation handlers plus profile context data.
 */
export default function useProfileViewNavigation({
  normalizedHandle,
  profile,
  fallbackProfile,
  rememberProfileState,
  didRememberRef,
}) {
  const { onNavigateSection, onRequestAddPost, onLogout, onSubmitGlobalSearch, onOpenProfile, onCloseProfile } =
    useAppShell();

  const handleProfileOpen = useProfileNavigation({
    onOpenProfile,
    rememberState: rememberProfileState,
    originView: "profile",
    originSection: "Profile",
    markRememberedRef: didRememberRef,
  });

  const baseNavigation = useViewNavigationActions({
    rememberState: rememberProfileState,
    didRememberRef,
    onNavigateSection,
    onRequestAddPost,
    onLogout,
    onSubmitGlobalSearch,
    onCloseView: onCloseProfile,
    originView: "profile",
    originSection: "Profile",
  });

  const handleHeaderSearch = useCallback(
    (value) => {
      const normalizedQuery = String(value ?? "").trim();
      if (!normalizedQuery) {
        return;
      }

      // Header search shares the aside/global search contract so profile does
      // not need a separate route or search-state owner.
      baseNavigation.handleAsideSearchSubmit(normalizedQuery);
    },
    [baseNavigation.handleAsideSearchSubmit]
  );

  return {
    ...baseNavigation,
    handleProfileOpen,
    handleHeaderSearch,
    onCloseProfile,
    normalizedHandle,
    profile,
    fallbackProfile,
  };
}
