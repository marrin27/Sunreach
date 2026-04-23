import { useCallback, useMemo, useRef } from "react";

import { useScrollRestore } from "../../../shared/hooks/useScrollRestore";
import useRememberState from "../../../shared/hooks/useRememberState";
import useParallelAsideScroll from "../../../shared/utils/useParallelAsideScroll";
import usePersistOnUnmount from "../../../shared/hooks/usePersistOnUnmount";
import { CURRENT_PROFILE_HANDLE } from "../../../shared/domain/profiles";
import { getProfileByHandle } from "../../../shared/repositories/profile/selectors";
import { getExploreParaTiTopTrends } from "../../../features/explore/repositories/exploreRepository";
import { CURRENT_USER } from "../feature-data";
import {
  navigateWithHomeSnapshot,
  openProfileFromHome,
} from "../Home.navigation";

function logHomeViewportDebug() {}

export default function useHomeNavigationState({
  initialScrollTop,
  selectedNewsId,
  onRememberState,
  onOpenProfile,
  onNavigateSection,
  onSubmitGlobalSearch,
  onLogout,
}) {
  const scrollContainerRef = useRef(null);
  const asideRef = useRef(null);
  const { rememberState: rememberHomeHook, latestScrollTopRef, didRememberRef } = useScrollRestore({
    scrollContainerRef,
    initialScrollTop,
    isDetailOpen: !!selectedNewsId,
  });

  useParallelAsideScroll({ asideRef, scrollContainerRef });

  const { remember: rememberHomeState } = useRememberState({
    rememberState: rememberHomeHook,
    onRememberState,
    getBasePayload: () => ({
      selectedNewsId,
    }),
  });

  usePersistOnUnmount({
    didRememberRef,
    persist: () => {
      const snapshot = rememberHomeState();
      logHomeViewportDebug("persist-on-unmount", { snapshot });
      return snapshot;
    },
  });

  const topExploreTrends = useMemo(() => getExploreParaTiTopTrends(), []);

  const handleProfileOpen = useCallback(
    (profile, navigationState = {}) => {
      const snapshot = rememberHomeState();
      logHomeViewportDebug("open-profile", { profileHandle: profile?.handle ?? null, snapshot });
      openProfileFromHome({
        rememberState: () => snapshot,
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

      if (destinationId === "Perfil") {
        const currentProfile =
          getProfileByHandle(CURRENT_PROFILE_HANDLE) ?? CURRENT_USER;
        handleProfileOpen(currentProfile);
        return;
      }

      navigateWithHomeSnapshot({
        rememberState: rememberHomeState,
        onNavigate: onNavigateSection,
        destinationId,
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
      destinationId: "Siguiendo",
    });
  }, [onNavigateSection, rememberHomeState]);

  const handleOpenExplore = useCallback(() => {
    handleNavClick("Explorar");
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
