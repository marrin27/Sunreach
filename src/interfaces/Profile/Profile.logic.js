import { useCallback } from "react";

import { useAppShell } from "../../contexts/AppShellContext";
import useProfileNavigation from "../../hooks/useProfileNavigation";
import useViewNavigationActions from "../../hooks/useViewNavigationActions";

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
