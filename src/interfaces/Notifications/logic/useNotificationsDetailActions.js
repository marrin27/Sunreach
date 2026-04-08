import { useCallback, useMemo, useState } from "react";

import { useFeedInteraction } from "../../../shared/contexts/FeedInteractionContext";

function logNotificationsDebug() {}

export default function useNotificationsDetailActions({
  detailOrigin,
  newsById,
  rememberSnapshot,
  selectedFeedSelection,
  setActiveTab,
}) {
  const { closeFeedDetail, openFeedDetail } = useFeedInteraction();
  const [selectedCommentId, setSelectedCommentId] = useState(null);
  const [selectedNewsIdFallback, setSelectedNewsIdFallback] = useState(null);
  const selectedNewsId = selectedFeedSelection?.id ?? selectedNewsIdFallback ?? null;
  const selectedEntityType = selectedFeedSelection?.type ?? null;

  const selectedNews = useMemo(() => {
    if (!selectedNewsId || !["news", "news"].includes(selectedEntityType)) {
      return null;
    }

    return newsById.get(String(selectedNewsId)) ?? null;
  }, [newsById, selectedEntityType, selectedNewsId]);

  const handleOpenNotification = useCallback(
    (notification) => {
      logNotificationsDebug("open-notification:input", { notification });

      if (!notification || notification.type === "forums" || notification.type === "foros") {
        logNotificationsDebug("open-notification:skip", { reason: "invalid-or-foros", notification });
        return;
      }

      const newsId = notification.targetNewsId ? String(notification.targetNewsId) : null;
      if (!newsId || !newsById.has(newsId)) {
        logNotificationsDebug("open-notification:skip", {
          reason: "missing-news",
          newsId,
          hasInMap: newsById.has(newsId),
        });
        return;
      }

      const news = newsById.get(newsId);
      rememberSnapshot?.();
      logNotificationsDebug("open-notification:navigate", {
        newsId,
        targetCommentId: notification.targetCommentId ?? null,
        entityType: "news",
      });
      if (typeof openFeedDetail === "function" && notification?.targetMediaId) {
        openFeedDetail({ entityType: "news", entity: news, options: { mediaId: notification.targetMediaId } });
      }
      setSelectedNewsIdFallback(newsId);
      setSelectedCommentId(notification.targetCommentId ?? null);
    },
    [openFeedDetail, newsById, rememberSnapshot]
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

      setSelectedCommentId(null);
      setSelectedNewsIdFallback(null);
      setActiveTab(tabId);

      const node = scrollContainerRef.current;
      if (node) {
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
