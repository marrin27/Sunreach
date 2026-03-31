import { useCallback } from "react";

import { useAppShell } from "../../shared/contexts/AppShellContext";
import useProfileNavigation from "../../shared/hooks/useProfileNavigation";
import useViewNavigationActions from "../../shared/hooks/useViewNavigationActions";

// DEPRECATED: Main controller moved to logic/useProfileController.js
// This file is kept for backwards compatibility during transition.

export { default as useProfileController } from "./logic/useProfileController";

export default function useProfileViewNavigation({
  normalizedHandle,
  profile,
  fallbackProfile,
  rememberProfileState,
  didRememberRef,
}) {
  const { onNavigateSection, onRequestAddNews, onLogout, onSubmitGlobalSearch, onOpenProfile, onCloseProfile } =
    useAppShell();

  const handleProfileOpen = useProfileNavigation({
    onOpenProfile,
    rememberState: rememberProfileState,
    originView: "profile",
    originSection: "Perfil",
    markRememberedRef: didRememberRef,
  });

  const baseNavigation = useViewNavigationActions({
    rememberState: rememberProfileState,
    didRememberRef,
    onNavigateSection,
    onRequestAddNews,
    onLogout,
    onSubmitGlobalSearch,
    originView: "profile",
    originSection: "Perfil",
  });

  const handleHeaderSearch = useCallback(
    (value) => {
      const normalizedQuery = String(value ?? "").trim();
      if (!normalizedQuery) {
        return;
      }

      baseNavigation.handleAsideSearchSubmit(normalizedQuery);
    },
    [baseNavigation]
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
