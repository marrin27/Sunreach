import { useEffect, useRef, useState } from "react";

import { useAppShell } from "../../../shared/contexts/AppShellContext";
import { useViewStateScope } from "../../../shared/contexts/ViewStateScopeContext";
import usePersistOnUnmount from "../../../shared/hooks/usePersistOnUnmount";
import useRememberState from "../../../shared/hooks/useRememberState";
import { useScrollRestore } from "../../../shared/hooks/useScrollRestore";
import useParallelAsideScroll from "../../../shared/utils/useParallelAsideScroll";
import useSiguiendoDerivedData from "./useSiguiendoDerivedData";
import useSiguiendoDetailActions from "./useSiguiendoDetailActions";
import useSiguiendoNavigation from "./useSiguiendoNavigation";

export default function useSiguiendoController() {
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

  const derivedData = useSiguiendoDerivedData({ profilePreferences });

  useEffect(() => {
    if (Object.keys(profilePreferences).length === 0) {
      setProfilePreferences(derivedData.initialProfilePreferences);
    }
  }, [derivedData.initialProfilePreferences, profilePreferences]);

  const detailActions = useSiguiendoDetailActions({
    profilePreferences,
    setProfilePreferences,
    profileDefaults: derivedData.profileDefaults,
    canFollowMore: derivedData.canFollowMore,
    profiles: derivedData.profiles,
  });

  const navigation = useSiguiendoNavigation({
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
