/**
 * @file Controller for History route hydration, snapshots, and post-detail flows.
 */
import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import { getExploreParaTiTopTrends } from "@/features/explore/repositories/explore.repository";
import { HISTORY_LIMITS } from "../feature-data/history.limits";
import { getUserByHandle } from "@/features/user/repositories";
import usePersistOnUnmount from "@/hooks/usePersistOnUnmount";
import useViewSnapshot from "@/hooks/useViewSnapshot";
import { useViewNavigationActions } from "@/hooks/useViewNavigationActions";
import useHistoryTabState from "./useHistoryTabState";
import { usePostInteraction } from "@/components/posts/behavior/context/PostInteractionContext";
import { useAppShell } from "@/application/appShell/context/AppShellContext";
import { useViewStateScope } from "@/application/state/context/ViewStateScopeContext";
import {
  HISTORY_PEOPLE,
  HISTORY_NEWS,
  HISTORY_SOURCES,
  listHistoryNews,
  listHistoryPeople,
  listHistorySources,
} from "@/features/history/repositories/history.repository";
import { buildHistoryTabPath } from "@/application/routing/viewPaths";
import { createHistoryPostBehaviorContract } from "../adapters/HistoryPostAdapter";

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
    onRequestAddNews,
    onOpenProfile,
    onSubmitGlobalSearch,
  } = useAppShell();
  const viewStateScope = useViewStateScope();
  const resolvedInitialActiveTab = normalizeHistoryTab(viewStateScope?.initialActiveTab);
  const resolvedInitialScrollTop = viewStateScope?.initialScrollTop ?? 0;
  const resolvedRememberState = viewStateScope?.onRememberState;
  const routeIdentity = viewStateScope?.routeKey ?? "history";

  const [activeTab, setActiveTab] = useState(resolvedInitialActiveTab);
  const [historyNews, setHistoryNews] = useState(HISTORY_NEWS);
  const [historyPeople, setHistoryPeople] = useState(HISTORY_PEOPLE);
  const [historySources, setHistorySources] = useState(HISTORY_SOURCES);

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
  const topExploreTrends = useMemo(() => getExploreParaTiTopTrends(), []);

  useEffect(() => {
    let isActive = true;

    async function loadHistoryData() {
      const [nextNews, nextPeople, nextSources] = await Promise.all([
        listHistoryNews(),
        listHistoryPeople(),
        listHistorySources(),
      ]);

      if (!isActive) {
        return;
      }

      setHistoryNews(nextNews);
      setHistoryPeople(nextPeople);
      setHistorySources(nextSources);
    }

    loadHistoryData();

    return () => {
      isActive = false;
    };
  }, []);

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

  const newsById = useMemo(() => {
    const map = new Map();
    limitedHistoryNews.forEach((news) => {
      map.set(news.id, news);
    });
    return map;
  }, [limitedHistoryNews]);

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
    handleAddNews,
    handleLogout,
    handleOpenProfile,
    handleAsideSearchSubmit,
  } = useViewNavigationActions({
    rememberState: buildSnapshot,
    didRememberRef,
    onNavigateSection,
    onRequestAddNews,
    onLogout,
    onOpenProfile,
    onSubmitGlobalSearch,
    originView: "history",
    originSection: "History",
    resolveOpenProfile: (profile) => {
      const resolvedUser = getUserByHandle(profile.handle, profile) ?? profile;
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

  const handleOpenContributionShortcut = (news) => {
    if (!news) {
      return;
    }

    historyPostBehaviorContract.onOpenDetail(news, { conversationMode: "contribution" });
  };

  const handleEditNews = (news) => {
    if (!news) {
      return;
    }

    handleAddNews({ presetPost: news });
  };

  const handleCloseNewsDetail = () => {
    onNavigatePath?.(buildHistoryTabPath(HISTORY_TAB_IDS.NEWS));
  };

  return {
    activeTab,
    activePeople,
    activeNews,
    asideRef,
    contentRegionRef,
    handleAddNews,
    handleAsideSearchSubmit,
    handleCloseNewsDetail,
    handleEditNews,
    handleLogout,
    handleNavigate,
    handleOpenContributionShortcut,
    handleSelectNews: historyPostBehaviorContract.onOpenDetail,
    handleOpenProfile,
    handleTabChange,
    historyPostBehaviorContract,
    historySources,
    scrollContainerRef,
    topExploreTrends,
  };
}

export default useHistoryController;