import { useCallback, useMemo, useRef } from "react";

import { useScrollRestore } from "@/hooks/useScrollRestore";
import useRememberState from "@/hooks/useRememberState";
import useParallelAsideScroll from "@/hooks/useParallelAsideScroll";
import usePersistOnUnmount from "@/hooks/usePersistOnUnmount";
import useProfileNavigation from "@/hooks/useProfileNavigation";
import useViewNavigationActions from "@/hooks/useViewNavigationActions";
import { getUserByHandle } from "@/features/user/repositories";
import { getExploreParaTiTopTrends } from "@/features/explore/repositories/explore.repository";
import { clearClientAuthSession } from "@/application/auth/authSession";

/**
 * Creates Home navigation handlers while preserving page memory.
 *
 * The hook owns scroll restoration refs, aside scroll synchronization, profile
 * opens, sidebar navigation, global search handoff, and logout behavior.
 * Snapshot navigation and profile opens go through the shared view navigation
 * hooks so Home follows the canonical cross-view contract.
 *
 * @param {object} params
 * @param {number} params.initialScrollTop Initial scroll position.
 * @param {string|null} params.selectedNewsId Selected post entity id.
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
    persist: rememberHomeState,
  });

  const topExploreTrends = useMemo(() => getExploreParaTiTopTrends(), []);

  const { handleNavigate, handleAsideSearchSubmit } = useViewNavigationActions({
    rememberState: rememberHomeState,
    didRememberRef,
    onNavigateSection,
    onSubmitGlobalSearch,
    originView: "home",
    originSection: "Home",
  });

  const handleProfileOpen = useProfileNavigation({
    onOpenProfile,
    rememberState: rememberHomeState,
    originView: "home",
    originSection: "Home",
    markRememberedRef: didRememberRef,
  });

  const handleLogout = useCallback(() => {
    clearClientAuthSession();
    if (typeof onLogout === "function") {
      onLogout();
    }
  }, [onLogout]);

  const handleOpenSubscriptionsPanel = useCallback(() => {
    handleNavigate("Following");
  }, [handleNavigate]);

  const handleOpenExplore = useCallback(() => {
    handleNavigate("Explore");
  }, [handleNavigate]);

  const handleOpenFeaturedSourceProfile = useCallback(
    (item) => {
      if (!item) {
        return;
      }

      const resolvedUser = getUserByHandle(item.handle, item);
      handleProfileOpen(
        resolvedUser
          ? {
              ...resolvedUser,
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
    handleNavClick: handleNavigate,
    handleLogout,
    handleAsideSearchSubmit,
    handleOpenSubscriptionsPanel,
    handleOpenExplore,
    handleOpenFeaturedSourceProfile,
  };
}
