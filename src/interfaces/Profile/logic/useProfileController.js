import { useCallback, useEffect, useRef, useState } from "react";
<<<<<<< HEAD
import { useClientNavigate } from "../../../platform/next/navigation/clientRouter";
=======
import { useClientNavigate } from "../../../app/next/navigation/clientRouter";
>>>>>>> improving_ui

import { useFeedback } from "../../../shared/contexts/FeedbackContext";
import usePersistOnUnmount from "../../../shared/hooks/usePersistOnUnmount";
import useRememberState from "../../../shared/hooks/useRememberState";
import { useScrollRestore } from "../../../shared/hooks/useScrollRestore";
import useParallelAsideScroll from "../../../shared/utils/useParallelAsideScroll";
import useProfileDerivedData from "./useProfileDerivedData";
import useProfileDetailActions from "./useProfileDetailActions";
import useProfileNavigation from "../Profile.logic";
<<<<<<< HEAD
import { buildProfileTabPath } from "../../../platform/next/routing/helpers/viewRouteHelpers";
=======
import { buildProfileTabPath } from "../../../app/next/routing/helpers/viewRouteHelpers";
>>>>>>> improving_ui

export default function useProfileController({
  profileHandle,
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
      rememberProfileState({ activeTab: tabId });
      setActiveTab(tabId);
      navigate(buildProfileTabPath(profileHandle, tabId));
    },
    [navigate, profileHandle, rememberProfileState]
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
