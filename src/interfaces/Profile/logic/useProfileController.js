import { useCallback, useEffect, useRef, useState } from "react";

import { useFeedback } from "../../../shared/contexts/FeedbackContext";
import usePersistOnUnmount from "../../../shared/hooks/usePersistOnUnmount";
import useRememberState from "../../../shared/hooks/useRememberState";
import { useScrollRestore } from "../../../shared/hooks/useScrollRestore";
import useParallelAsideScroll from "../../../shared/utils/useParallelAsideScroll";
import useProfileDerivedData from "./useProfileDerivedData";
import useProfileDetailActions from "./useProfileDetailActions";
import useProfileNavigation from "./useProfileNavigation";

export default function useProfileController({
  profileHandle,
  fallbackProfile,
  initialScrollTop = 0,
  initialActiveTab = "posts",
  onRememberState,
}) {
  const refs = {
    scrollContainerRef: useRef(null),
    asideRef: useRef(null),
  };
  const [activeTab, setActiveTab] = useState(initialActiveTab);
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

  const prevHandleRef = useRef(derivedData.normalizedHandle);
  useEffect(() => {
    if (prevHandleRef.current !== derivedData.normalizedHandle) {
      setActiveTab(initialActiveTab ?? "posts");
      prevHandleRef.current = derivedData.normalizedHandle;
    }
  }, [derivedData.normalizedHandle, initialActiveTab]);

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

      handleAddNews({ presetPost: entry });
    },
    [handleAddNews]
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
      handleTimelineTabChange: setActiveTab,
    },
  };
}
