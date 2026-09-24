import { useCallback, useMemo, useState } from "react";

import { useFeedInteraction } from "@/components/posts/behavior/context/FeedInteractionContext";

function logNotificationsDebug() {}

/**
 * Owns notification-to-post-detail actions.
 *
 * Notification cards may point at real news/comment/media entities from the
 * simulated backend. This hook validates the target before opening detail, saves
 * the host snapshot for return navigation, and clears transient selection when
 * tabs or detail state close.
 *
 * @param {Object} options - Detail action dependencies.
 * @param {Object|null} options.detailOrigin - Route origin payload for closing detail.
 * @param {Map<string, Object>} options.newsById - News lookup used to validate targets.
 * @param {Function} [options.rememberSnapshot] - Persists the current list state.
 * @param {{type: string, id: string}|null} [options.selectedFeedSelection] - Active route selection.
 * @param {Function} options.setActiveTab - Active tab setter.
 * @returns {Object} Selected news/comment state and notification detail handlers.
 */
export default function useNotificationsDetailActions({
  detailOrigin,
  newsById,
  rememberSnapshot,
  selectedFeedSelection,
  setActiveTab,
}) {
  const { closeFeedDetail, openNewsDetail } = useFeedInteraction();
  const [selectedCommentId, setSelectedCommentId] = useState(null);
  const [selectedNewsIdFallback, setSelectedNewsIdFallback] = useState(null);
  const selectedEntityType = selectedFeedSelection?.type ?? null;
  // Route-backed selections are authoritative, but local fallback keeps the
  // embedded detail working in shells that have not moved selection into route state.
  const selectedNewsId =
    selectedEntityType === "news"
      ? selectedFeedSelection?.id ?? null
      : selectedNewsIdFallback ?? null;

  const selectedNews = useMemo(() => {
    if (!selectedNewsId) {
      return null;
    }

    return newsById.get(String(selectedNewsId)) ?? null;
  }, [newsById, selectedNewsId]);

  const handleOpenNotification = useCallback(
    (notification) => {
      logNotificationsDebug("open-notification:input", { notification });

      if (!notification || notification.type === "forums" || notification.type === "forums") {
        // Forum notifications are navigation events, not post-detail events, so
        // they must not try to resolve against the news map.
        logNotificationsDebug("open-notification:skip", { reason: "invalid-or-forums", notification });
        return;
      }

      const newsId = notification.targetNewsId ? String(notification.targetNewsId) : null;
      if (!newsId || !newsById.has(newsId)) {
        // Notifications are only allowed to point at backend-backed mock content.
        // Missing targets are ignored instead of manufacturing a detail entity.
        logNotificationsDebug("open-notification:skip", {
          reason: "missing-news",
          newsId,
          hasInMap: newsById.has(newsId),
        });
        return;
      }

      const news = newsById.get(newsId);
      // Save the list snapshot before opening post detail so closing can restore
      // tab, scroll, and selection state without depending on browser history.
      rememberSnapshot?.();
      logNotificationsDebug("open-notification:navigate", {
        newsId,
        targetCommentId: notification.targetCommentId ?? null,
        entityType: "news",
      });
      openNewsDetail?.(news, notification?.targetMediaId ? { mediaId: notification.targetMediaId } : {});
      setSelectedNewsIdFallback(newsId);
      setSelectedCommentId(notification.targetCommentId ?? null);
    },
    [newsById, openNewsDetail, rememberSnapshot]
  );

  const handleNotificationKeyDown = useCallback(
    (event, notification) => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        handleOpenNotification(notification);
      }
    },
    [handleOpenNotification]
  );

  const handleCloseDetail = useCallback(() => {
    const hostSnapshot = rememberSnapshot?.({
      selectedNewsId: null,
      selectedOpinionId: null,
      feedSelection: null,
      selectedFeedEntity: null,
    });
    closeFeedDetail?.({
      detailOrigin: {
        ...(detailOrigin ?? {}),
        ...(hostSnapshot ? { originSnapshot: hostSnapshot } : {}),
      },
    });
    setSelectedCommentId(null);
    setSelectedNewsIdFallback(null);
  }, [closeFeedDetail, detailOrigin, rememberSnapshot]);

  const handleTabChange = useCallback(
    ({ tabId, activeTab, scrollContainerRef }) => {
      if (tabId === activeTab) {
        return;
      }

      // Tab changes reset transient detail state; the next detail selection must
      // come from a notification click or route selection, not stale local state.
      setSelectedCommentId(null);
      setSelectedNewsIdFallback(null);
      setActiveTab(tabId);

      const node = scrollContainerRef.current;
      if (node) {
        // Avoid animated scroll here. The tab switch is a content replacement,
        // and smooth scrolling can fight scroll restoration in the route shell.
        const previousBehavior = node.style.scrollBehavior;
        node.style.scrollBehavior = "auto";
        node.scrollTop = 0;
        node.style.scrollBehavior = previousBehavior;
      }
    },
    [setActiveTab]
  );

  return {
    selectedNews,
    selectedCommentId,
    handleOpenNotification,
    handleNotificationKeyDown,
    handleCloseDetail,
    handleTabChange,
  };
}
