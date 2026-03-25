import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";

import { getExploreParaTiTopTrends } from "../../shared/repositories/exploreRepository";
import { LIMITS } from "../../shared/constants/constants";
import { getProfileByHandle } from "../../shared/repositories/profile/selectors";
import { useScrollRestore } from "../../shared/hooks/useScrollRestore";
import useRememberState from "../../shared/hooks/useRememberState";
import usePersistOnUnmount from "../../shared/hooks/usePersistOnUnmount";
import { useFeedInteraction } from "../../shared/contexts/FeedInteractionContext";
import { useAppShell } from "../../shared/contexts/AppShellContext";
import { useViewStateScope } from "../../shared/contexts/ViewStateScopeContext";
import { HISTORY_PEOPLE, HISTORY_POSTS } from "../../shared/repositories/historyRepository";
import { buildHistorialTabPath } from "../../app/routes/viewRouteHelpers";

export function useHistorialController() {
  const navigate = useNavigate();
  const {
    onNavigateSection,
    onLogout,
    onRequestAddNews,
    onOpenProfile,
    onSubmitGlobalSearch,
  } = useAppShell();
  const viewStateScope = useViewStateScope();
  const resolvedInitialActiveTab = viewStateScope?.initialActiveTab ?? "posts";
  const resolvedInitialSelectedPostId = viewStateScope?.initialSelectedPostId ?? null;
  const resolvedInitialScrollTop = viewStateScope?.initialScrollTop ?? 0;
  const resolvedRememberState = viewStateScope?.onRememberState;
  const routeIdentity = viewStateScope?.routeKey ?? "history";

  const [activeTab, setActiveTab] = useState(resolvedInitialActiveTab);
  const [selectedPostId, setSelectedPostId] = useState(resolvedInitialSelectedPostId);
  const [detailConversationMode, setDetailConversationMode] = useState("comentarios");

  const { registerInteractionHandlers, closeFeedDetail, openFeedDetail } = useFeedInteraction();
  const limitedHistoryPosts = useMemo(() => HISTORY_POSTS.slice(0, LIMITS.historyMaxPosts), []);
  const limitedHistoryPeople = useMemo(
    () => HISTORY_PEOPLE.slice(0, LIMITS.historyMaxPeople),
    []
  );

  const scrollContainerRef = useRef(null);
  const contentRegionRef = useRef(null);
  const asideRef = useRef(null);

  const { latestScrollTopRef, rememberState: rememberSnapshotHook, didRememberRef } = useScrollRestore({
    scrollContainerRef,
    initialScrollTop: resolvedInitialScrollTop,
    isDetailOpen: !!selectedPostId,
  });

  const hydratedRouteRef = useRef(null);
  const didHydrateSelectedPostRef = useRef(false);
  const snapshotSignatureRef = useRef(null);
  const topExploreTrends = useMemo(() => getExploreParaTiTopTrends(), []);

  useEffect(() => {
    if (hydratedRouteRef.current === routeIdentity) {
      return;
    }

    const normalizedInitialTab = resolvedInitialActiveTab ?? "posts";
    setActiveTab((previousTab) =>
      previousTab === normalizedInitialTab ? previousTab : normalizedInitialTab
    );
    hydratedRouteRef.current = routeIdentity;
  }, [resolvedInitialActiveTab, routeIdentity]);

  useEffect(() => {
    if (didHydrateSelectedPostRef.current) {
      return;
    }

    if (resolvedInitialSelectedPostId == null) {
      return;
    }

    setSelectedPostId((current) => (current == null ? resolvedInitialSelectedPostId : current));
    didHydrateSelectedPostRef.current = true;
  }, [resolvedInitialSelectedPostId]);

  const buildHistorySnapshotPayload = useCallback(
    () => ({ activeTab, selectedPostId }),
    [activeTab, selectedPostId]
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
  }, [buildHistorySnapshotPayload, latestScrollTopRef, resolvedRememberState, selectedPostId]);

  usePersistOnUnmount({
    didRememberRef,
    persist: buildHistorySnapshot,
  });

  const postsById = useMemo(() => {
    const map = new Map();
    limitedHistoryPosts.forEach((post) => {
      map.set(post.id, post);
    });
    return map;
  }, [limitedHistoryPosts]);

  const activePosts = useMemo(
    () => (activeTab === "posts" ? limitedHistoryPosts : []),
    [activeTab, limitedHistoryPosts]
  );
  const activePeople = useMemo(
    () => (activeTab === "personas" ? limitedHistoryPeople : []),
    [activeTab, limitedHistoryPeople]
  );

  const handleTabChange = (tabId) => {
    if (tabId === activeTab) {
      return;
    }

    setActiveTab(tabId);
    setSelectedPostId(null);
    navigate(buildHistorialTabPath(tabId));

    const node = scrollContainerRef.current;
    if (node) {
      const previousBehavior = node.style.scrollBehavior;
      node.style.scrollBehavior = "auto";
      node.scrollTop = 0;
      node.style.scrollBehavior = previousBehavior;
    }
  };

  const handleNavigate = (section) => {
    const snapshot = {
      scrollTop: scrollContainerRef.current?.scrollTop ?? latestScrollTopRef.current ?? 0,
      ...buildHistorySnapshotPayload(),
    };
    didRememberRef.current = true;
    resolvedRememberState?.(snapshot);
    onNavigateSection?.(section);
  };

  const handleAddNews = () => {
    const snapshot = {
      scrollTop: scrollContainerRef.current?.scrollTop ?? latestScrollTopRef.current ?? 0,
      ...buildHistorySnapshotPayload(),
    };
    didRememberRef.current = true;
    resolvedRememberState?.(snapshot);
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
    const snapshot = {
      scrollTop: scrollContainerRef.current?.scrollTop ?? latestScrollTopRef.current ?? 0,
      ...buildHistorySnapshotPayload(),
    };
    didRememberRef.current = true;
    resolvedRememberState?.(snapshot);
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
    const snapshot = {
      scrollTop: scrollContainerRef.current?.scrollTop ?? latestScrollTopRef.current ?? 0,
      ...buildHistorySnapshotPayload(),
    };
    didRememberRef.current = true;
    resolvedRememberState?.(snapshot);
    onSubmitGlobalSearch?.(query, {
      originView: "history",
      originSection: "Historial",
      stateSnapshot: snapshot,
    });
  };

  const selectedPost = useMemo(() => {
    if (!selectedPostId) {
      return null;
    }

    return postsById.get(selectedPostId) ?? null;
  }, [postsById, selectedPostId]);

  const handleSelectPost = useCallback((post, options = {}) => {
    if (!post) {
      return;
    }

    setSelectedPostId(post.id);
    openFeedDetail?.({ entityType: "news", entity: post, options });
    setDetailConversationMode("comentarios");
  }, [openFeedDetail]);

  useEffect(() => {
    return registerInteractionHandlers({
      openPostDetail: (post, options = {}) => {
        if (!post?.id) return;
        handleSelectPost(post, options);
      },
    });
  }, [handleSelectPost, registerInteractionHandlers]);

  const handleOpenDiscussionShortcut = (post) => {
    if (!post) {
      return;
    }

    setSelectedPostId(post.id);
    openFeedDetail?.({
      entityType: "news",
      entity: post,
      options: { conversationMode: "discursion" },
    });
    setDetailConversationMode("discursion");
  };

  const handleEditPost = (post) => {
    if (!post) {
      return;
    }

    const snapshot = {
      scrollTop: scrollContainerRef.current?.scrollTop ?? latestScrollTopRef.current ?? 0,
      ...buildHistorySnapshotPayload(),
    };
    didRememberRef.current = true;
    resolvedRememberState?.(snapshot);
    onRequestAddNews?.({
      originView: "history",
      originSection: "Historial",
      stateSnapshot: snapshot,
      presetPost: post,
    });
  };

  const handleClosePostDetail = () => {
    setSelectedPostId(null);
    closeFeedDetail?.();
    setDetailConversationMode("comentarios");
  };

  return {
    activeTab,
    activePeople,
    activePosts,
    asideRef,
    contentRegionRef,
    detailConversationMode,
    didRememberRef,
    handleAddNews,
    handleAsideSearchSubmit,
    handleClosePostDetail,
    handleEditPost,
    handleLogout,
    handleNavigate,
    handleOpenDiscussionShortcut,
    handleOpenProfile,
    handleTabChange,
    scrollContainerRef,
    selectedPost,
    topExploreTrends,
  };
}
