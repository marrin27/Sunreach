import { useCallback, useMemo, useRef } from "react";

import { useScrollRestore } from "../../../shared/hooks/useScrollRestore";
import useRememberState from "../../../shared/hooks/useRememberState";
import useParallelAsideScroll from "../../../shared/utils/useParallelAsideScroll";
import {
  CURRENT_PROFILE_HANDLE,
  getProfileByHandle,
} from "../../../shared/data/profiles";
import { getExploreParaTiTopTrends } from "../../../shared/data/explore";
import { NAVIGATION_DESTINATIONS } from "../../../app/navigation/adapters/destinationAdapter";
import { HOME_DESTINATION_POLICIES } from "../../../app/navigation/config/intents";
import { CURRENT_USER } from "../data";
import {
  navigateWithHomeSnapshot,
  openProfileFromHome,
} from "../Home.navigation";

export default function useHomeNavigationState({
  initialScrollTop,
  selectedPostId,
  onRememberState,
  onOpenProfile,
  onNavigateSection,
  onSubmitGlobalSearch,
  onLogout,
}) {
  const scrollContainerRef = useRef(null);
  const asideRef = useRef(null);
  const { rememberState: rememberHomeHook, latestScrollTopRef } = useScrollRestore({
    scrollContainerRef,
    initialScrollTop,
    isDetailOpen: !!selectedPostId,
  });

  useParallelAsideScroll({ asideRef, scrollContainerRef });

  const { remember: rememberHomeState } = useRememberState({
    rememberState: rememberHomeHook,
    onRememberState,
    getBasePayload: () => ({
      selectedPostId,
    }),
  });

  const topExploreTrends = useMemo(() => getExploreParaTiTopTrends(), []);

  const handleProfileOpen = useCallback(
    (profile, navigationState = {}) => {
      openProfileFromHome({
        rememberState: rememberHomeState,
        onOpenProfile,
        profile,
        navigationState,
      });
    },
    [onOpenProfile, rememberHomeState]
  );

  const handleNavClick = useCallback(
    (destinationId) => {
      if (!destinationId) {
        return;
      }

      if (destinationId === NAVIGATION_DESTINATIONS.PERFIL) {
        const currentProfile =
          getProfileByHandle(CURRENT_PROFILE_HANDLE) ?? CURRENT_USER;
        handleProfileOpen(currentProfile);
        return;
      }

      navigateWithHomeSnapshot({
        rememberState: rememberHomeState,
        onNavigate: onNavigateSection,
        destinationId,
        destinationPolicies: HOME_DESTINATION_POLICIES,
      });
    },
    [handleProfileOpen, onNavigateSection, rememberHomeState]
  );

  const handleLogout = useCallback(() => {
    localStorage.removeItem("token");
    if (typeof onLogout === "function") {
      onLogout();
    }
  }, [onLogout]);

  const handleAsideSearchSubmit = useCallback(
    (query) => {
      navigateWithHomeSnapshot({
        rememberState: rememberHomeState,
        onNavigate: onSubmitGlobalSearch,
        destinationId: query,
      });
    },
    [onSubmitGlobalSearch, rememberHomeState]
  );

  const handleOpenSubscriptionsPanel = useCallback(() => {
    navigateWithHomeSnapshot({
      rememberState: rememberHomeState,
      onNavigate: onNavigateSection,
      destinationId: NAVIGATION_DESTINATIONS.SIGUIENDO,
    });
  }, [onNavigateSection, rememberHomeState]);

  const handleOpenExplore = useCallback(() => {
    handleNavClick(NAVIGATION_DESTINATIONS.EXPLORAR);
  }, [handleNavClick]);

  const handleOpenFeaturedSourceProfile = useCallback(
    (item) => {
      if (!item) {
        return;
      }

      const resolvedProfile = getProfileByHandle(item.handle, item);
      handleProfileOpen(resolvedProfile ?? item);
    },
    [handleProfileOpen]
  );

  return {
    scrollContainerRef,
    asideRef,
    latestScrollTopRef,
    topExploreTrends,
    rememberHomeState,
    handleProfileOpen,
    handleNavClick,
    handleLogout,
    handleAsideSearchSubmit,
    handleOpenSubscriptionsPanel,
    handleOpenExplore,
    handleOpenFeaturedSourceProfile,
  };
}
