import { useEffect, useRef, useState } from "react";

import { useAppShell } from "@/application/routeShell/context/AppShellContext";
import { useViewStateScope } from "@/application/state/context/ViewStateScopeContext";
import usePersistOnUnmount from "../../../hooks/usePersistOnUnmount";
import useRememberState from "../../../hooks/useRememberState";
import { useScrollRestore } from "../../../hooks/useScrollRestore";
import useParallelAsideScroll from "../../../hooks/useParallelAsideScroll";
import useFollowingDerivedData from "./useFollowingDerivedData";
import useFollowingDetailActions from "./useFollowingDetailActions";
import useFollowingNavigation from "./useFollowingNavigation";
import {
  FOLLOWING_PROFILES,
  listFollowingProfiles,
} from "../../../features/following/repositories/followingRepository";

/**
 * Coordinates the Following interface.
 *
 * The controller owns scroll restoration, aside scroll coupling, profile
 * preference initialization, follow/unfollow actions, and navigation callbacks
 * so the page component can remain a layout shell.
 *
 * @returns {object} Refs, profile data, limits, navigation handlers, and detail
 * action handlers for the Following page.
 */
export default function useFollowingController() {
  const { onNavigateSection, onLogout, onRequestAddNews, onOpenProfile, onSubmitGlobalSearch } =
    useAppShell();
  const viewStateScope = useViewStateScope();
  const resolvedInitialScrollTop = viewStateScope?.initialScrollTop ?? 0;
  const resolvedRememberState = viewStateScope?.onRememberState;

  const refs = {
    scrollContainerRef: useRef(null),
    asideRef: useRef(null),
  };
  const didRememberRef = useRef(false);

  const { rememberState } = useScrollRestore({
    scrollContainerRef: refs.scrollContainerRef,
    initialScrollTop: resolvedInitialScrollTop,
    isDetailOpen: false,
  });

  useParallelAsideScroll({ asideRef: refs.asideRef, scrollContainerRef: refs.scrollContainerRef });

  const { remember: rememberFollowingState } = useRememberState({
    rememberState,
    didRememberRef,
    onRememberState: resolvedRememberState,
  });

  usePersistOnUnmount({ didRememberRef, persist: rememberFollowingState });

  const [profilePreferences, setProfilePreferences] = useState(() => ({}));
  const [followingProfiles, setFollowingProfiles] = useState(FOLLOWING_PROFILES);

  useEffect(() => {
    let isActive = true;

    async function loadFollowingProfiles() {
      const profiles = await listFollowingProfiles();
      if (isActive) {
        setFollowingProfiles(profiles);
      }
    }

    loadFollowingProfiles();

    return () => {
      isActive = false;
    };
  }, []);

  const derivedData = useFollowingDerivedData({ followingProfiles, profilePreferences });

  useEffect(() => {
    if (Object.keys(profilePreferences).length === 0) {
      setProfilePreferences(derivedData.initialProfilePreferences);
    }
  }, [derivedData.initialProfilePreferences, profilePreferences]);

  const detailActions = useFollowingDetailActions({
    profilePreferences,
    setProfilePreferences,
    profileDefaults: derivedData.profileDefaults,
    canFollowMore: derivedData.canFollowMore,
    profiles: derivedData.profiles,
  });

  const navigation = useFollowingNavigation({
    rememberFollowingState,
    didRememberRef,
    onNavigateSection,
    onRequestAddNews,
    onLogout,
    onSubmitGlobalSearch,
    onOpenProfile,
  });

  const { setShowFollowLimitNotice, pendingUnfollowId, cancelUnfollowConfirm } = detailActions;

  useEffect(() => {
    if (derivedData.canFollowMore) {
      setShowFollowLimitNotice(false);
    }
  }, [derivedData.canFollowMore, setShowFollowLimitNotice]);

  useEffect(() => {
    if (!pendingUnfollowId) {
      return undefined;
    }

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        cancelUnfollowConfirm();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [cancelUnfollowConfirm, pendingUnfollowId]);

  return {
    refs,
    profiles: derivedData.profiles,
    followingLimit: derivedData.followingLimit,
    canFollowMore: derivedData.canFollowMore,
    topExploreTrends: derivedData.topExploreTrends,
    navigation,
    detailActions,
  };
}
