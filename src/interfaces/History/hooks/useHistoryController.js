/**
 * Main controller hook for the History interface.
 * 
 * Manages history view state across three sections:
 * - News: Recently viewed news items
 * - Direct: Direct messages or conversations
 * - People: Recently viewed profiles
 * 
 * Orchestrates:
 * - Tab navigation (news, direct, people)
 * - Scroll restoration and position tracking
 * - Detail panel (selectedNewsId) with comment selection
 * - Trending data from Explore
 * - State persistence via ViewStateScopeContext
 * 
 * @param {Object} config
 * @param {Function} config.onNavigatePath - Route navigation handler
 * @returns {Object} Controller state and actions
 */
import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import { getExploreParaTiTopTrends } from "../../../features/explore/repositories/exploreRepository";
import { HISTORY_LIMITS } from "../feature-data/history.limits";
import { getProfileByHandle } from "../../../repositories/profile/selectors";
import { useScrollRestore } from "../../../hooks/useScrollRestore";
import useRememberState from "../../../hooks/useRememberState";
import usePersistOnUnmount from "../../../hooks/usePersistOnUnmount";
import { useFeedInteraction } from "../../../contexts/FeedInteractionContext";
import { useAppShell } from "../../../contexts/AppShellContext";
import { useViewStateScope } from "../../../contexts/ViewStateScopeContext";
import { HISTORY_PEOPLE, HISTORY_NEWS } from "../../../features/history/repositories/historyRepository";
import { buildHistoryTabPath } from "@/application/routing/viewRouteHelpers";
import { createHistoryFeedBehaviorContract } from "../adapters/HistoryFeedAdapter";
import { createHistorySnapshot, persistHistorySnapshot } from "../state/historySnapshot";

const HISTORY_TAB_IDS = {
  NEWS: "news",
  DIRECT: "direct",
  PEOPLE: "people",
};

const normalizeHistoryTab = (tabId) => {
  if (tabId === HISTORY_TAB_IDS.NEWS || tabId === HISTORY_TAB_IDS.DIRECT || tabId === HISTORY_TAB_IDS.PEOPLE) {
    return tabId;
  }
  if (tabId === "directo") return HISTORY_TAB_IDS.DIRECT;
  if (tabId === "personas") return HISTORY_TAB_IDS.PEOPLE;
  return HISTORY_TAB_IDS.NEWS;
};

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
  const [detailConversationMode, setDetailConversationMode] = useState("comentarios");

  const { closeFeedDetail, openFeedDetail } = useFeedInteraction();
  const limitedHistoryNews = useMemo(() => HISTORY_NEWS.slice(0, HISTORY_LIMITS.maxNews), []);
  const limitedHistoryPeople = useMemo(
    () => HISTORY_PEOPLE.slice(0, HISTORY_LIMITS.maxPeople),
    []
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
    if (hydratedRouteRef.current === routeIdentity) {
      return;
    }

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

    const nextSelectedNewsId =
      resolvedInitialSelectedNewsId && newsById.has(resolvedInitialSelectedNewsId)
        ? resolvedInitialSelectedNewsId
        : null;

    setSelectedNewsId(nextSelectedNewsId);
    setSelectedCommentId(nextSelectedNewsId ? resolvedInitialSelectedCommentId ?? null : null);
    setDetailConversationMode(
      nextSelectedNewsId && resolvedInitialConversationMode === "discursion"
        ? "discursion"
        : "comentarios"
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
    setActiveTab(nextTabId);
    setSelectedNewsId(null);
    setSelectedCommentId(null);
    onNavigatePath?.(buildHistoryTabPath(nextTabId));

    const node = scrollContainerRef.current;
    if (node) {
      const previousBehavior = node.style.scrollBehavior;
      node.style.scrollBehavior = "auto";
      node.scrollTop = 0;
      node.style.scrollBehavior = previousBehavior;
    }
  };

  const handleNavigate = (section) => {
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
      originSection: "Historial",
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

    const resolvedProfile = getProfileByHandle(profile.handle, profile) ?? profile;
    const snapshot = createHistorySnapshot({
      scrollContainerRef,
      latestScrollTopRef,
      buildHistorySnapshotPayload,
    });
    persistHistorySnapshot({ snapshot, didRememberRef, resolvedRememberState });
    onOpenProfile?.(
      {
        id: resolvedProfile.handle ?? resolvedProfile.id ?? resolvedProfile.displayName,
        displayName: resolvedProfile.displayName,
        handle: resolvedProfile.handle,
      },
      {
        originView: "history",
        originSection: "Historial",
        stateSnapshot: snapshot,
        originProfileHandle: resolvedProfile.handle,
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
      originSection: "Historial",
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

    setSelectedNewsId(news.id);
    setSelectedCommentId(options.initialSelectedCommentId ?? options.commentId ?? null);
    setDetailConversationMode(options.conversationMode === "discursion" ? "discursion" : "comentarios");
  }, []);

  const historyFeedBehaviorContract = useMemo(
    () =>
      createHistoryFeedBehaviorContract({
        entityType: "news",
        openFeedDetail,
        rememberHistoryState,
        onFallbackDetail: handleFallbackSelectNews,
      }),
    [handleFallbackSelectNews, openFeedDetail, rememberHistoryState]
  );

  const handleOpenDiscussionShortcut = (news) => {
    if (!news) {
      return;
    }

    historyFeedBehaviorContract.onOpenDetail(news, { conversationMode: "discursion" });
  };

  const handleEditNews = (news) => {
    if (!news) {
      return;
    }

    const snapshot = createHistorySnapshot({
      scrollContainerRef,
      latestScrollTopRef,
      buildHistorySnapshotPayload,
    });
    persistHistorySnapshot({ snapshot, didRememberRef, resolvedRememberState });
    onRequestAddNews?.({
      originView: "history",
      originSection: "Historial",
      stateSnapshot: snapshot,
      presetNews: news,
    });
  };

  const handleCloseNewsDetail = () => {
    setSelectedNewsId(null);
    setSelectedCommentId(null);
    closeFeedDetail?.();
    setDetailConversationMode("comentarios");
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
    handleOpenDiscussionShortcut,
    handleSelectNews: historyFeedBehaviorContract.onOpenDetail,
    handleOpenProfile,
    handleTabChange,
    historyFeedBehaviorContract,
    scrollContainerRef,
    selectedNews,
    selectedCommentId,
    topExploreTrends,
  };
}

export default useHistoryController;

