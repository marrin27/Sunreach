import { useCallback, useMemo, useRef } from "react";

import { useScrollRestore } from "../../../hooks/useScrollRestore";
import useRememberState from "../../../hooks/useRememberState";
import useParallelAsideScroll from "../../../hooks/useParallelAsideScroll";
import usePersistOnUnmount from "../../../hooks/usePersistOnUnmount";
import { CURRENT_PROFILE_HANDLE } from "@/repositories/profile/currentUser";
import { getProfileByHandle } from "@/repositories/profile";
import { getExploreParaTiTopTrends } from "../../../features/explore/repositories/explore.repository";
import { CURRENT_USER } from "../feature-data";
import { clearClientAuthSession } from "@/application/auth/authSession";
import {
  navigateWithHomeSnapshot,
  openProfileFromHome,
} from "../routing/homeNavigation";

function logHomeViewportDebug() {}

/**
 * Creates Home navigation handlers while preserving page memory.
 *
 * The hook owns scroll restoration refs, aside scroll synchronization, profile
 * opens, sidebar navigation, global search handoff, and logout behavior.
 *
 * @param {object} params
 * @param {number} params.initialScrollTop Initial scroll position.
 * @param {string|null} params.selectedNewsId Selected feed entity id.
 * @param {Function} params.onRememberState Page memory callback.
 * @param {Function} params.onOpenProfile App-level profile navigation.
 * @param {Function} params.onNavigateSection App-level section navigation.
 * @param {Function} params.onSubmitGlobalSearch Global search callback.
 * @param {Function} params.onLogout Logout callback.
 * @returns {object} Home refs, trends, snapshot callback, and navigation
 * handlers.
 */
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
    clearClientAuthSession();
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
      handleProfileOpen(
        resolvedProfile
          ? {
              ...resolvedProfile,
              ...(item.userId ? { userId: item.userId } : {}),
            }
          : item
      );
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
