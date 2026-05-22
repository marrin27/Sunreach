import { useCallback, useEffect, useRef, useState } from "react";
import { useClientNavigate } from "@/application/navigation/clientNavigation";

import { useFeedback } from "@/components/feedback/context/FeedbackContext";
import usePersistOnUnmount from "../../../hooks/usePersistOnUnmount";
import useRememberState from "../../../hooks/useRememberState";
import { useScrollRestore } from "../../../hooks/useScrollRestore";
import useParallelAsideScroll from "../../../hooks/useParallelAsideScroll";
import useProfileDerivedData from "./useProfileDerivedData";
import useProfileDetailActions from "./useProfileDetailActions";
import useProfileNavigation from "./useProfileViewNavigation";
import { buildProfileTabPath } from "@/application/navigation/viewPaths";
import { buildPathWithQuery } from "@/application/navigation/query";

/**
 * Coordinates Profile page state, route-backed tabs, scroll memory, and actions.
 *
 * The controller keeps tab state local after initial hydration, while profile
 * identity changes are allowed to reset it. This prevents profile tab flicker
 * when route memory updates during navigation.
 *
 * @param {Object} options - Controller options.
 * @param {string} options.profileHandle - Profile handle from the route.
 * @param {Object} [options.fallbackProfile] - Fallback profile projection.
 * @param {number} [options.initialScrollTop=0] - Initial scroll position.
 * @param {string} [options.initialActiveTab="news"] - Initial profile tab.
 * @param {Function} [options.onRememberState] - Route memory persistence callback.
 * @returns {Object} Profile refs, derived data, detail actions, navigation, and handlers.
 */
export default function useProfileController({
  profileHandle,
  profileUserId,
  fallbackProfile,
  initialScrollTop = 0,
  initialActiveTab = "news",
  onRememberState,
}) {
  const navigate = useClientNavigate();

  const refs = {
    scrollContainerRef: useRef(null),
    asideRef: useRef(null),
  };
  const [activeTab, setActiveTab] = useState(initialActiveTab);
  const routeIdentity = `profile:${profileHandle ?? ""}`;
  const { showFeedback } = useFeedback();

  const derivedData = useProfileDerivedData({
    profileHandle,
    profileUserId,
    fallbackProfile,
    showFeedback,
  });

  const detailActions = useProfileDetailActions({
    profile: derivedData.profile,
    profileInitialFollowing: derivedData.profileInitialFollowing,
    profileNotificationsEnabled: derivedData.profileNotificationsEnabled,
  });

  useParallelAsideScroll({ asideRef: refs.asideRef, scrollContainerRef: refs.scrollContainerRef });

  const prevHandleRef = useRef(routeIdentity);
  useEffect(() => {
    if (prevHandleRef.current !== routeIdentity) {
      // Rehydrate tab state only when the viewed profile changes. Prop changes
      // from route memory alone should not override a user's tab click.
      setActiveTab(initialActiveTab ?? "news");
      prevHandleRef.current = routeIdentity;
    }
  }, [initialActiveTab, routeIdentity]);

  const { didRememberRef, rememberState } = useScrollRestore({
    scrollContainerRef: refs.scrollContainerRef,
    initialScrollTop,
    isDetailOpen: false,
    restoreKey: derivedData.normalizedHandle,
  });

  const { remember: rememberProfileState } = useRememberState({
    rememberState,
    didRememberRef,
    onRememberState,
    getBasePayload: () => ({ activeTab }),
  });

  usePersistOnUnmount({ didRememberRef, persist: rememberProfileState });

  const navigation = useProfileNavigation({
    normalizedHandle: derivedData.normalizedHandle,
    profile: derivedData.profile,
    fallbackProfile,
    rememberProfileState,
    didRememberRef,
  });

  const { onCloseProfile, handleAddNews } = navigation;

  const handleBackClick = useCallback(() => {
    // Persist before delegating to the shell so return navigation can restore
    // the tab and scroll position without relying on browser history state.
    rememberProfileState();
    didRememberRef.current = true;
    onCloseProfile?.();
  }, [didRememberRef, onCloseProfile, rememberProfileState]);

  const handleEditTimelineEntry = useCallback(
    (entry) => {
      if (!entry) {
        return;
      }

      handleAddNews({ presetNews: entry });
    },
    [handleAddNews]
  );

  const handleTimelineTabChange = useCallback(
    (tabId) => {
      // Store the intended tab before route navigation; the route host may
      // remount the page before React commits the local tab update.
      rememberProfileState({ activeTab: tabId });
      setActiveTab(tabId);
      navigate(
        buildPathWithQuery(buildProfileTabPath(profileHandle, tabId), {
          userId: derivedData.resolvedProfileUserId,
        })
      );
    },
    [derivedData.resolvedProfileUserId, navigate, profileHandle, rememberProfileState]
  );

  return {
    refs,
    activeTab,
    rememberProfileState,
    derivedData,
    detailActions,
    navigation,
    handlers: {
      handleBackClick,
      handleEditTimelineEntry,
      handleTimelineTabChange,
    },
  };
}
