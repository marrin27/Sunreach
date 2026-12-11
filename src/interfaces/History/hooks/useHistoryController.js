/**
 * @file Controller for History route hydration, snapshots, and post-detail flows.
 */
import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import useTopExploreTrends from "@/features/explore/hooks/useTopExploreTrends";
import { HISTORY_LIMITS } from "../feature-data/history.limits";
import { resolveUserByHandle } from "@/features/user/repositories";
import usePersistOnUnmount from "@/hooks/usePersistOnUnmount";
import useViewSnapshot from "@/hooks/useViewSnapshot";
import { useViewNavigationActions } from "@/hooks/useViewNavigationActions";
import useHistoryTabState from "./useHistoryTabState";
import { usePostInteraction } from "@/components/posts/behavior/contexts/PostInteractionContext";
import { useAppShell } from "@/application/appShell/context/AppShellContext";
import { useViewStateScope } from "@/application/state/context/ViewStateScopeContext";
import {
  listHistoryNewsPage,
  listHistoryPeople,
} from "@/features/history/repositories/history.repository";
import { buildHistoryTabPath } from "@/application/routing/viewPaths";
import { createHistoryPostBehaviorContract } from "../adapters/HistoryPostAdapter";
import { useFeaturedSources } from "@/features/user";

const HISTORY_TAB_IDS = {
  NEWS: "news",
  DIRECT: "direct",
  PEOPLE: "people",
};

/**
 * Normalizes current and legacy History tab route ids.
 *
 * @param {string} tabId - Raw tab id from route or memory.
 * @returns {"news"|"direct"|"people"} Canonical History tab id.
 */
const normalizeHistoryTab = (tabId) => {
  if (tabId === HISTORY_TAB_IDS.NEWS || tabId === HISTORY_TAB_IDS.DIRECT || tabId === HISTORY_TAB_IDS.PEOPLE) {
    return tabId;
  }
  if (tabId === "directo") return HISTORY_TAB_IDS.DIRECT;
  if (tabId === "personas") return HISTORY_TAB_IDS.PEOPLE;
  return HISTORY_TAB_IDS.NEWS;
};

/**
 * Main controller hook for the History interface.
 *
 * Manages tab hydration, scroll restoration, cross-view
 * navigation snapshots, profile opening, and adapter-backed post behavior.
 * Routed-only detail opens; no local fallback detail state.
 *
 * @param {Object} [config={}] - Controller options.
 * @param {Function} [config.onNavigatePath] - Route navigation handler.
 * @returns {Object} Controller state, refs, derived data, and actions.
 */
export function useHistoryController({ onNavigatePath } = {}) {
  const {
    onNavigateSection,
    onLogout,
    onRequestAddPost,
    onOpenProfile,
    onSubmitGlobalSearch,
  } = useAppShell();
  const viewStateScope = useViewStateScope();
  const resolvedInitialActiveTab = normalizeHistoryTab(viewStateScope?.initialActiveTab);
  const resolvedInitialScrollTop = viewStateScope?.initialScrollTop ?? 0;
  const resolvedRememberState = viewStateScope?.onRememberState;
  const routeIdentity = viewStateScope?.routeKey ?? "history";

  const [activeTab, setActiveTab] = useState(resolvedInitialActiveTab);
  const [historyNews, setHistoryNews] = useState([]);
  const [historyPeople, setHistoryPeople] = useState([]);
  const [historyCursor, setHistoryCursor] = useState(null);
  const [hasMoreHistory, setHasMoreHistory] = useState(false);
  const [isLoadingMoreHistory, setIsLoadingMoreHistory] = useState(false);
  const [historyLoadError, setHistoryLoadError] = useState(null);
  const [isLoadingHistory, setIsLoadingHistory] = useState(true);
  const { featuredSources, error: featuredSourcesError } = useFeaturedSources();

  const { openPostDetail } = usePostInteraction();
  const limitedHistoryNews = useMemo(
    () => historyNews.slice(0, HISTORY_LIMITS.maxNews),
    [historyNews]
  );
  const limitedHistoryPeople = useMemo(
    () => historyPeople.slice(0, HISTORY_LIMITS.maxPeople),
    [historyPeople]
  );

  const scrollContainerRef = useRef(null);
  const contentRegionRef = useRef(null);
  const asideRef = useRef(null);

  const buildHistorySnapshotPayload = useCallback(
    () => ({ activeTab }),
    [activeTab]
  );

  const { buildSnapshot, didRememberRef, latestScrollTopRef } = useViewSnapshot({
    scrollContainerRef,
    initialScrollTop: resolvedInitialScrollTop,
    onRememberState: resolvedRememberState,
    getBasePayload: buildHistorySnapshotPayload,
  });

  const hydratedRouteRef = useRef(null);
  const snapshotSignatureRef = useRef(null);
  const topExploreTrends = useTopExploreTrends();

  useEffect(() => {
    let isActive = true;

    async function loadHistoryData() {
      try {
        const [nextNewsPage, nextPeople] = await Promise.all([
          listHistoryNewsPage(),
          listHistoryPeople(),
        ]);

        if (!isActive) {
          return;
        }

        setHistoryNews(nextNewsPage.items);
        setHistoryCursor(nextNewsPage.nextCursor);
        setHasMoreHistory(nextNewsPage.hasMore);
        setHistoryPeople(nextPeople);
      } catch (error) {
        if (isActive) {
          setHistoryLoadError(error ?? new Error("Unable to load history"));
        }
      } finally {
        if (isActive) {
          setIsLoadingHistory(false);
        }
      }
    }

    loadHistoryData();

    return () => {
      isActive = false;
    };
  }, []);

  const loadMoreHistory = useCallback(async () => {
    if (!hasMoreHistory || isLoadingMoreHistory) {
      return;
    }

    setIsLoadingMoreHistory(true);

    try {
      const nextPage = await listHistoryNewsPage({ cursor: historyCursor });

      setHistoryNews((previous) => {
        const seen = new Set(previous.map((item) => String(item.id)));
        const appended = nextPage.items.filter(
          (item) => !seen.has(String(item.id))
        );

        return appended.length ? [...previous, ...appended] : previous;
      });
      setHistoryCursor(nextPage.nextCursor);
      setHasMoreHistory(nextPage.hasMore);
    } catch (error) {
      setHistoryLoadError(error ?? new Error("Unable to load more history"));
    } finally {
      setIsLoadingMoreHistory(false);
    }
  }, [hasMoreHistory, historyCursor, isLoadingMoreHistory]);

  useEffect(() => {
    if (hydratedRouteRef.current === routeIdentity) {
      return;
    }

    const normalizedInitialTab = normalizeHistoryTab(resolvedInitialActiveTab);
    setActiveTab((previousTab) =>
      previousTab === normalizedInitialTab ? previousTab : normalizedInitialTab
    );
    hydratedRouteRef.current = routeIdentity;
  }, [resolvedInitialActiveTab, routeIdentity]);

  useEffect(() => {
    if (typeof resolvedRememberState !== "function") {
      return;
    }

    const snapshot = {
      scrollTop: scrollContainerRef.current?.scrollTop ?? latestScrollTopRef.current ?? 0,
      ...buildHistorySnapshotPayload(),
    };
    const signature = JSON.stringify(snapshot);

    if (snapshotSignatureRef.current === signature) {
      return;
    }

    snapshotSignatureRef.current = signature;
    resolvedRememberState(snapshot);
  }, [buildHistorySnapshotPayload, latestScrollTopRef, resolvedRememberState, activeTab]);

  usePersistOnUnmount({
    didRememberRef,
    persist: buildSnapshot,
  });

  const activeNews = useMemo(
    () => (activeTab === HISTORY_TAB_IDS.NEWS ? limitedHistoryNews : []),
    [activeTab, limitedHistoryNews]
  );
  const activePeople = useMemo(
    () => (activeTab === HISTORY_TAB_IDS.PEOPLE ? limitedHistoryPeople : []),
    [activeTab, limitedHistoryPeople]
  );

  const {
    handleNavigate,
    handleAddPost,
    handleLogout,
    handleOpenProfile,
    handleAsideSearchSubmit,
  } = useViewNavigationActions({
    rememberState: buildSnapshot,
    didRememberRef,
    onNavigateSection,
    onRequestAddPost,
    onLogout,
    onOpenProfile,
    onSubmitGlobalSearch,
    originView: "history",
    originSection: "History",
    resolveOpenProfile: (profile) => {
      const resolvedUser = resolveUserByHandle(profile.handle, { allowFallback: true, fallbackUser: profile }) ?? profile;
      return {
        id: resolvedUser.handle ?? resolvedUser.id ?? resolvedUser.displayName,
        displayName: resolvedUser.displayName,
        handle: resolvedUser.handle,
      };
    },
    getOpenProfilePayload: (profile) => ({
      originUserHandle: profile?.handle,
    }),
  });

  const rememberHistoryState = useCallback(() => buildSnapshot(), [buildSnapshot]);

  const { handleTabChange } = useHistoryTabState({
    setActiveTab,
    onNavigatePath,
    buildHistoryTabPath,
    normalizeHistoryTab,
    scrollContainerRef,
    activeTab,
  });

  const historyPostBehaviorContract = useMemo(
    () =>
      createHistoryPostBehaviorContract({
        entityType: "news",
        openPostDetail,
        rememberHistoryState,
      }),
    [openPostDetail, rememberHistoryState]
  );

  const handleEditPost = (news) => {
    if (!news) {
      return;
    }

    handleAddPost({ presetPost: news });
  };

  const handleCloseNewsDetail = useCallback(() => {
    if (typeof onNavigatePath !== "function") {
      return;
    }

    onNavigatePath(buildHistoryTabPath(HISTORY_TAB_IDS.NEWS));
  }, [onNavigatePath]);

  return {
    activeTab,
    activePeople,
    activeNews,
    asideRef,
    contentRegionRef,
    handleAddPost,
    handleAsideSearchSubmit,
    handleEditPost,
    handleCloseNewsDetail,
    handleLogout,
    handleNavigate,
    handleSelectNews: historyPostBehaviorContract.onOpenDetail,
    handleOpenProfile,
    handleTabChange,
    historyPostBehaviorContract,
    scrollContainerRef,
    topExploreTrends,
    featuredSources,
    featuredSourcesError,
    hasMoreHistory,
    isLoadingHistory,
    isLoadingMoreHistory,
    loadMoreHistory,
    historyLoadError,
  };
}

export default useHistoryController;