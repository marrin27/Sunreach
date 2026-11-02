import { useCallback, useMemo, useRef } from "react";

import { useScrollRestore } from "@/hooks/useScrollRestore";
import useRememberState from "@/hooks/useRememberState";
import useParallelAsideScroll from "@/hooks/useParallelAsideScroll";
import usePersistOnUnmount from "@/hooks/usePersistOnUnmount";
import useProfileNavigation from "@/hooks/useProfileNavigation";
import useResolvedProfileNavigation from "@/hooks/useResolvedProfileNavigation";
import useViewNavigationActions from "@/hooks/useViewNavigationActions";
import { getExploreParaTiTopTrends } from "@/features/explore/repositories/explore.repository";
import { clearClientAuthSession } from "@/application/auth/authSession";
import { NAV_DESTINATIONS } from "@/application/navigation/sections";

/**
 * Stable empty base payload for Home page memory snapshots.
 *
 * Defined at module scope so its identity never changes between renders and
 * `useRememberState` can keep `remember` referentially stable.
 *
 * @returns {object} Empty base payload.
 */
const getHomeBasePayload = () => ({});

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
    isDetailOpen: false,
  });

  useParallelAsideScroll({ asideRef, scrollContainerRef });

  const { remember: rememberHomeState } = useRememberState({
    rememberState: rememberHomeHook,
    didRememberRef,
    onRememberState,
    getBasePayload: getHomeBasePayload,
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
    handleNavigate(NAV_DESTINATIONS.FOLLOWING);
  }, [handleNavigate]);

  const handleOpenExplore = useCallback(() => {
    handleNavigate(NAV_DESTINATIONS.EXPLORE);
  }, [handleNavigate]);

  const handleOpenFeaturedSourceProfile = useResolvedProfileNavigation({
    onOpenProfile,
    rememberState: rememberHomeState,
    originView: "home",
    originSection: "Home",
    markRememberedRef: didRememberRef,
    transform: (item, resolvedUser) => {
      const r = resolvedUser ?? item;
      return {
        ...r,
        ...(item.userId ? { userId: item.userId } : {}),
      };
    },
  });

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
