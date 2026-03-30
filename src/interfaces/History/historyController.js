// DEPRECATED: Controller moved to logic/useHistoryController.js
// This file is kept for backwards compatibility during transition.
// Use logic/useHistoryController.js directly.

export { default as useHistorialController } from "./logic/useHistoryController";

  useEffect(() => {
    if (hydratedRouteRef.current === routeIdentity) {
      return;
    }

    const normalizedInitialTab = resolvedInitialActiveTab ?? "news";
    setActiveTab((previousTab) =>
      previousTab === normalizedInitialTab ? previousTab : normalizedInitialTab
    );
    hydratedRouteRef.current = routeIdentity;
  }, [resolvedInitialActiveTab, routeIdentity]);

  useEffect(() => {
    if (didHydrateSelectedNewsRef.current) {
      return;
    }

    if (resolvedInitialSelectedNewsId == null) {
      return;
    }

    setSelectedNewsId((current) => (current == null ? resolvedInitialSelectedNewsId : current));
    didHydrateSelectedNewsRef.current = true;
  }, [resolvedInitialSelectedNewsId]);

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

  const activeNews = useMemo(
    () => (activeTab === "news" ? limitedHistoryNews : []),
    [activeTab, limitedHistoryNews]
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
    setSelectedNewsId(null);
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

  const handleSelectNews = useCallback((news, options = {}) => {
    if (!news) {
      return;
    }

    setSelectedNewsId(news.id);
    openFeedDetail?.({ entityType: "news", entity: news, options });
    setDetailConversationMode("comentarios");
  }, [openFeedDetail]);

  useEffect(() => {
    return registerInteractionHandlers({
      openNewsDetail: (news, options = {}) => {
        if (!news?.id) return;
        handleSelectNews(news, options);
      },
    });
  }, [handleSelectNews, registerInteractionHandlers]);

  const handleOpenDiscussionShortcut = (news) => {
    if (!news) {
      return;
    }

    setSelectedNewsId(news.id);
    openFeedDetail?.({
      entityType: "news",
      entity: news,
      options: { conversationMode: "discursion" },
    });
    setDetailConversationMode("discursion");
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
    closeFeedDetail?.();
    setDetailConversationMode("comentarios");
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
    handleOpenProfile,
    handleTabChange,
    scrollContainerRef,
    selectedNews,
    topExploreTrends,
  };
}
