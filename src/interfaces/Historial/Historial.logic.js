import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";

import { getExploreParaTiTopTrends } from "../../shared/data/explore";
import { LIMITS } from "../../shared/config/constants";
import { getProfileByHandle } from "../../shared/data/profiles";
import { useScrollRestore } from "../../shared/hooks/useScrollRestore";
import useRememberState from "../../shared/hooks/useRememberState";
import usePersistOnUnmount from "../../shared/hooks/usePersistOnUnmount";
import { usePostInteraction } from "../../shared/contexts/PostInteractionContext";
import { useAppShell } from "../../shared/contexts/AppShellContext";
import { useViewStateScope } from "../../shared/contexts/ViewStateScopeContext";
import { historyPeople, historyPosts } from "./Historial.data";
import {
  buildHistorialTabPath,
  buildPostPath,
} from "../../app/navigation/config/detailRoutes.config";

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

  const { registerInteractionHandlers, closeFeedDetail, openPostDetail } = usePostInteraction();
  const limitedHistoryPosts = useMemo(() => historyPosts.slice(0, LIMITS.historyMaxPosts), []);
  const limitedHistoryPeople = useMemo(
    () => historyPeople.slice(0, LIMITS.historyMaxPeople),
    []
  );

  const scrollContainerRef = useRef(null);
  const contentRegionRef = useRef(null);
  const asideRef = useRef(null);

  const { rememberState: rememberSnapshotHook, didRememberRef } = useScrollRestore({
    scrollContainerRef,
    initialScrollTop: resolvedInitialScrollTop,
    isDetailOpen: !!selectedPostId,
  });

  const hydratedRouteRef = useRef(null);
  const didHydrateSelectedPostRef = useRef(false);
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

  const { remember: buildHistorySnapshot } = useRememberState({
    rememberState: rememberSnapshotHook,
    didRememberRef,
    onRememberState: resolvedRememberState,
    getBasePayload: () => ({ activeTab, selectedPostId }),
  });

  useEffect(() => {
    if (typeof resolvedRememberState !== "function") {
      return;
    }

    resolvedRememberState(buildHistorySnapshot());
  }, [activeTab, buildHistorySnapshot, resolvedRememberState]);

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
    const snapshot = buildHistorySnapshot();
    didRememberRef.current = true;
    resolvedRememberState?.(snapshot);
    onNavigateSection?.(section);
  };

  const handleAddNews = () => {
    const snapshot = buildHistorySnapshot();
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
    const snapshot = buildHistorySnapshot();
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
    const snapshot = buildHistorySnapshot();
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

  const handleSelectPost = useCallback((post) => {
    if (!post) {
      return;
    }

    setSelectedPostId(post.id);
    if (typeof openPostDetail === "function") {
      openPostDetail(post);
    } else {
      navigate(buildPostPath(post.id));
    }
    setDetailConversationMode("comentarios");
  }, [navigate, openPostDetail]);

  useEffect(() => {
    return registerInteractionHandlers({
      openPostDetail: (post) => {
        if (!post?.id) return;
        handleSelectPost(post);
      },
    });
  }, [handleSelectPost, registerInteractionHandlers]);

  const handleOpenDiscussionShortcut = (post) => {
    if (!post) {
      return;
    }

    setSelectedPostId(post.id);
    if (typeof openPostDetail === "function") {
      openPostDetail(post, { conversationMode: "discursion" });
    } else {
      navigate(buildPostPath(post.id));
    }
    setDetailConversationMode("discursion");
  };

  const handleEditPost = (post) => {
    if (!post) {
      return;
    }

    const snapshot = buildHistorySnapshot();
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
    if (typeof closeFeedDetail === "function") {
      closeFeedDetail({ fallbackPath: buildHistorialTabPath(activeTab) });
    } else {
      navigate(buildHistorialTabPath(activeTab));
    }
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
