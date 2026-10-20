import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import { useAppShell } from "@/application/appShell/context/AppShellContext";
import { useViewStateScope } from "@/application/state/context/ViewStateScopeContext";
import usePersistOnUnmount from "@/hooks/usePersistOnUnmount";
import useRememberState from "@/hooks/useRememberState";
import { useScrollRestore } from "@/hooks/useScrollRestore";
import useParallelAsideScroll from "@/hooks/useParallelAsideScroll";
import useFollowingDerivedData from "./useFollowingDerivedData";
import useFollowingPreferences from "./useFollowingPreferences";
import useFollowingUserActions from "./useFollowingUserActions";
import useFollowingNavigation from "./useFollowingNavigation";
import { getExploreParaTiTopTrends } from "@/features/explore/repositories/explore.repository";
import {
  listFollowingUsers,
  listFollowingSuggestions,
} from "@/features/following/repositories/following.repository";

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
  const { onNavigateSection, onLogout, onRequestAddPost, onOpenProfile, onSubmitGlobalSearch } =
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

  const [followingUsers, setFollowingUsers] = useState([]);
  const [isLoadingFollowingUsers, setIsLoadingFollowingUsers] = useState(true);
  const [followingError, setFollowingError] = useState(null);
  const [reloadToken, setReloadToken] = useState(0);
  const [suggestedSources, setSuggestedSources] = useState([]);

  const preferences = useFollowingPreferences({ followingUsers });
  const { seedPreferences } = preferences;

  const retryFollowingUsers = useCallback(() => {
    setFollowingError(null);
    setIsLoadingFollowingUsers(true);
    setReloadToken((token) => token + 1);
  }, []);

  useEffect(() => {
    let isActive = true;

    async function loadFollowingSuggestions() {
      try {
        const suggestions = await listFollowingSuggestions();
        if (isActive) {
          setSuggestedSources(suggestions);
        }
      } catch {
        if (isActive) {
          setSuggestedSources([]);
        }
      }
    }

    loadFollowingSuggestions();

    return () => {
      isActive = false;
    };
  }, []);

  useEffect(() => {
    let isActive = true;

    async function loadFollowingUsers() {
      try {
        const profiles = await listFollowingUsers();
        if (isActive) {
          setFollowingUsers(profiles);
          seedPreferences(profiles);
        }
      } catch (error) {
        if (isActive) {
          setFollowingError(error);
        }
      } finally {
        if (isActive) {
          setIsLoadingFollowingUsers(false);
        }
      }
    }

    loadFollowingUsers();

    return () => {
      isActive = false;
    };
  }, [seedPreferences, reloadToken]);

  const derivedData = useFollowingDerivedData({
    followingUsers,
    profilePreferences: preferences.profilePreferences,
  });

  const topExploreTrends = useMemo(() => getExploreParaTiTopTrends(), []);

  const detailActions = useFollowingUserActions({
    preferences,
    canFollowMore: derivedData.canFollowMore,
    profiles: derivedData.profiles,
  });

  const navigation = useFollowingNavigation({
    rememberFollowingState,
    didRememberRef,
    onNavigateSection,
    onRequestAddPost,
    onLogout,
    onSubmitGlobalSearch,
    onOpenProfile,
  });

  return {
    refs,
    profiles: derivedData.profiles,
    isLoadingProfiles: isLoadingFollowingUsers,
    hasFollowingError: Boolean(followingError),
    retryFollowingUsers,
    followingLimit: derivedData.followingLimit,
    canFollowMore: derivedData.canFollowMore,
    topExploreTrends,
    suggestedSources,
    navigation,
    detailActions,
  };
}
