/**
 * @file Controller for History route hydration, snapshots, and post-detail flows.
 */
import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import { getExploreParaTiTopTrends } from "@/features/explore/repositories/explore.repository";
import { HISTORY_LIMITS } from "../feature-data/history.limits";
import { getUserByHandle } from "@/features/user/repositories";
import { useScrollRestore } from "@/hooks/useScrollRestore";
import useRememberState from "@/hooks/useRememberState";
import usePersistOnUnmount from "@/hooks/usePersistOnUnmount";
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
import { createHistorySnapshot, persistHistorySnapshot } from "../state/historySnapshot";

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
 * Manages tab hydration, scroll restoration, post-detail selection, cross-view
 * navigation snapshots, profile opening, and adapter-backed post behavior.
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
  const resolvedInitialSelectedNewsId = viewStateScope?.initialSelectedNewsId ?? null;
  const resolvedInitialConversationMode = viewStateScope?.initialConversationMode ?? null;
  const resolvedInitialSelectedCommentId = viewStateScope?.initialSelectedCommentId ?? null;
  const resolvedInitialScrollTop = viewStateScope?.initialScrollTop ?? 0;
  const resolvedRememberState = viewStateScope?.onRememberState;
  const routeIdentity = viewStateScope?.routeKey ?? "history";

  const [activeTab, setActiveTab] = useState(resolvedInitialActiveTab);
  const [selectedNewsId, setSelectedNewsId] = useState(resolvedInitialSelectedNewsId);
  const [selectedCommentId, setSelectedCommentId] = useState(null);
  const [detailConversationMode, setDetailConversationMode] = useState("comments");
  const [historyNews, setHistoryNews] = useState(HISTORY_NEWS);
  const [historyPeople, setHistoryPeople] = useState(HISTORY_PEOPLE);
  const [historySources, setHistorySources] = useState(HISTORY_SOURCES);

  const { closePostDetail, openPostDetail } = usePostInteraction();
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

  const { latestScrollTopRef, rememberState: rememberSnapshotHook, didRememberRef } = useScrollRestore({
    scrollContainerRef,
    initialScrollTop: resolvedInitialScrollTop,
    isDetailOpen: !!selectedNewsId,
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

    // Route state is allowed to rehydrate local tabs only when the logical route
    // identity changes; otherwise user tab clicks could be overwritten by
    // intermediate view-state merges.
    const normalizedInitialTab = normalizeHistoryTab(resolvedInitialActiveTab);
    setActiveTab((previousTab) =>
      previousTab === normalizedInitialTab ? previousTab : normalizedInitialTab
    );
    hydratedRouteRef.current = routeIdentity;
  }, [resolvedInitialActiveTab, routeIdentity]);

  const buildHistorySnapshotPayload = useCallback(
    () => ({ activeTab, selectedNewsId }),
    [activeTab, selectedNewsId]
  );

  const { remember: buildHistorySnapshot } = useRememberState({
    rememberState: rememberSnapshotHook,
    didRememberRef,
    onRememberState: resolvedRememberState,
    getBasePayload: buildHistorySnapshotPayload,
  });

  useEffect(() => {
    if (typeof resolvedRememberState !== "function") {
      return;
    }

    // Keep parent route memory up to date while avoiding a feedback loop: the
    // signature prevents writing the same snapshot after parent rerenders.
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
  }, [buildHistorySnapshotPayload, latestScrollTopRef, resolvedRememberState, selectedNewsId]);

  usePersistOnUnmount({
    didRememberRef,
    persist: buildHistorySnapshot,
  });

  const newsById = useMemo(() => {
    const map = new Map();
    limitedHistoryNews.forEach((news) => {
      map.set(news.id, news);
    });
    return map;
  }, [limitedHistoryNews]);

  useEffect(() => {
    if (hydratedRouteRef.current !== routeIdentity) {
      return;
    }

    // Deep-linked detail can only open entities present in the History mock
    // repository. Unknown ids are ignored instead of inventing post content.
    const nextSelectedNewsId =
      resolvedInitialSelectedNewsId && newsById.has(resolvedInitialSelectedNewsId)
        ? resolvedInitialSelectedNewsId
        : null;

    setSelectedNewsId(nextSelectedNewsId);
    setSelectedCommentId(nextSelectedNewsId ? resolvedInitialSelectedCommentId ?? null : null);
    setDetailConversationMode(
      nextSelectedNewsId && resolvedInitialConversationMode === "contribution"
        ? "contribution"
        : "comments"
    );
  }, [
    newsById,
    resolvedInitialConversationMode,
    resolvedInitialSelectedCommentId,
    resolvedInitialSelectedNewsId,
    routeIdentity,
  ]);

  const activeNews = useMemo(
    () => (activeTab === HISTORY_TAB_IDS.NEWS ? limitedHistoryNews : []),
    [activeTab, limitedHistoryNews]
  );
  const activePeople = useMemo(
    () => (activeTab === HISTORY_TAB_IDS.PEOPLE ? limitedHistoryPeople : []),
    [activeTab, limitedHistoryPeople]
  );

  const handleTabChange = (tabId) => {
    if (tabId === activeTab) {
      return;
    }

    const nextTabId = normalizeHistoryTab(tabId);
    // Switching tabs clears embedded detail state; a selected news item should
    // belong to an explicit route/detail action, not leak between categories.
    setActiveTab(nextTabId);
    setSelectedNewsId(null);
    setSelectedCommentId(null);
    onNavigatePath?.(buildHistoryTabPath(nextTabId));

    const node = scrollContainerRef.current;
    if (node) {
      // Replace content instantly at the top of the tab. Smooth scrolling here
      // would conflict with route-level scroll restoration.
      const previousBehavior = node.style.scrollBehavior;
      node.style.scrollBehavior = "auto";
      node.scrollTop = 0;
      node.style.scrollBehavior = previousBehavior;
    }
  };

  const handleNavigate = (section) => {
    // Cross-view navigation always persists the same snapshot shape so the app
    // shell can restore History regardless of the destination section.
    const snapshot = createHistorySnapshot({
      scrollContainerRef,
      latestScrollTopRef,
      buildHistorySnapshotPayload,
    });
    persistHistorySnapshot({ snapshot, didRememberRef, resolvedRememberState });
    onNavigateSection?.(section);
  };

  const handleAddNews = () => {
    const snapshot = createHistorySnapshot({
      scrollContainerRef,
      latestScrollTopRef,
      buildHistorySnapshotPayload,
    });
    persistHistorySnapshot({ snapshot, didRememberRef, resolvedRememberState });
    onRequestAddNews?.({
      originView: "history",
      originSection: "History",
      stateSnapshot: snapshot,
    });
  };

  const handleLogout = () => {
    didRememberRef.current = true;
    onLogout?.();
  };

  const handleOpenProfile = (profile) => {
    if (!profile) {
      return;
    }

    // History entries are projections; resolve the canonical user before
    // leaving so profile routes never depend on stale copied identity fields.
    const resolvedUser = getUserByHandle(profile.handle, profile) ?? profile;
    const snapshot = createHistorySnapshot({
      scrollContainerRef,
      latestScrollTopRef,
      buildHistorySnapshotPayload,
    });
    persistHistorySnapshot({ snapshot, didRememberRef, resolvedRememberState });
    onOpenProfile?.(
      {
        id: resolvedUser.handle ?? resolvedUser.id ?? resolvedUser.displayName,
        displayName: resolvedUser.displayName,
        handle: resolvedUser.handle,
      },
      {
        originView: "history",
        originSection: "History",
        stateSnapshot: snapshot,
        originUserHandle: resolvedUser.handle,
      }
    );
  };

  const handleAsideSearchSubmit = (query) => {
    const snapshot = createHistorySnapshot({
      scrollContainerRef,
      latestScrollTopRef,
      buildHistorySnapshotPayload,
    });
    persistHistorySnapshot({ snapshot, didRememberRef, resolvedRememberState });
    onSubmitGlobalSearch?.(query, {
      originView: "history",
      originSection: "History",
      stateSnapshot: snapshot,
    });
  };

  const selectedNews = useMemo(() => {
    if (!selectedNewsId) {
      return null;
    }

    return newsById.get(selectedNewsId) ?? null;
  }, [newsById, selectedNewsId]);

  const rememberHistoryState = useCallback(() => {
    const snapshot = createHistorySnapshot({
      scrollContainerRef,
      latestScrollTopRef,
      buildHistorySnapshotPayload,
    });
    persistHistorySnapshot({ snapshot, didRememberRef, resolvedRememberState });
    return snapshot;
  }, [buildHistorySnapshotPayload, didRememberRef, latestScrollTopRef, resolvedRememberState]);

  const handleFallbackSelectNews = useCallback((news, options = {}) => {
    if (!news) {
      return;
    }

    // Fallback detail keeps History usable in shells where routed post detail is
    // unavailable, while preserving the same conversation/comment options.
    setSelectedNewsId(news.id);
    setSelectedCommentId(options.initialSelectedCommentId ?? options.commentId ?? null);
    setDetailConversationMode(options.conversationMode === "contribution" ? "contribution" : "comments");
  }, []);

  const historyPostBehaviorContract = useMemo(
    () =>
      createHistoryPostBehaviorContract({
        entityType: "news",
        openPostDetail,
        rememberHistoryState,
        onFallbackDetail: handleFallbackSelectNews,
      }),
    [handleFallbackSelectNews, openPostDetail, rememberHistoryState]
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

    // Editing uses the composer flow, but the origin snapshot lets cancel/back
    // return to the same History tab and scroll position.
    const snapshot = createHistorySnapshot({
      scrollContainerRef,
      latestScrollTopRef,
      buildHistorySnapshotPayload,
    });
    persistHistorySnapshot({ snapshot, didRememberRef, resolvedRememberState });
    onRequestAddNews?.({
      originView: "history",
      originSection: "History",
      stateSnapshot: snapshot,
      presetPost: news,
    });
  };

  const handleCloseNewsDetail = () => {
    // Closing detail returns to the news tab route because History detail is only
    // valid for news entities in this interface.
    setSelectedNewsId(null);
    setSelectedCommentId(null);
    closePostDetail?.();
    setDetailConversationMode("comments");
    onNavigatePath?.(buildHistoryTabPath(HISTORY_TAB_IDS.NEWS));
  };

  return {
    activeTab,
    activePeople,
    activeNews,
    asideRef,
    contentRegionRef,
    detailConversationMode,
    didRememberRef,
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
    selectedNews,
    selectedCommentId,
    topExploreTrends,
  };
}

export default useHistoryController;

