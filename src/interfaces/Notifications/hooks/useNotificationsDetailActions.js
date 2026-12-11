import { useCallback } from "react";

import { usePostInteraction } from "@/components/posts/behavior/contexts/PostInteractionContext";

function logNotificationsDebug() {}

/**
 * Owns notification-to-post-detail actions.
 *
 * Notification cards point at real news entities from the simulated backend.
 * This hook validates the target before opening detail, saves the host
 * snapshot for return navigation, and clears transient selection when
 * tabs or detail state close.
 * Routed-only detail opens with comment deep-link support.
 *
 * @param {Object} options - Detail action dependencies.
 * @param {Object|null} options.detailOrigin - Route origin payload for closing detail.
 * @param {Map<string, Object>} options.newsById - News lookup used to validate targets.
 * @param {Function} [options.rememberSnapshot] - Persists the current list state.
 * @param {Function} options.setActiveTab - Active tab setter.
 * @returns {Object} Notification detail handlers.
 */
export default function useNotificationsDetailActions({
  newsById,
  rememberSnapshot,
  setActiveTab,
}) {
  const { openPostDetail } = usePostInteraction();

  const handleOpenNotification = useCallback(
    (notification) => {
      logNotificationsDebug("open-notification:input", {
        type: notification?.type ?? null,
        targetNewsId: notification?.targetNewsId ?? null,
        targetCommentId: notification?.targetCommentId ?? null,
        targetReplyId: notification?.targetReplyId ?? null,
      });

      if (!notification || notification.type === "forums") {
        logNotificationsDebug("open-notification:skip", {
          reason: "invalid-or-forums",
          type: notification?.type ?? null,
        });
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
      // Opinion posts use their own route segment; opening one as news would 404.
      const entityType = news?.type === "opinion" ? "opinion" : "news";
      rememberSnapshot?.();
      logNotificationsDebug("open-notification:navigate", {
        newsId,
        targetCommentId: notification.targetCommentId ?? null,
        entityType,
      });
      openPostDetail?.({
        entityType,
        entity: news,
        options: {
          ...(notification.targetMediaId ? { mediaId: notification.targetMediaId } : {}),
          ...(notification.targetCommentId ? { commentId: notification.targetCommentId } : {}),
          ...(notification.targetCommentId && notification.targetReplyId
            ? { replyId: notification.targetReplyId }
            : {}),
        },
      });
    },
    [newsById, openPostDetail, rememberSnapshot]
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

  const handleTabChange = useCallback(
    ({ tabId, activeTab, scrollContainerRef }) => {
      if (tabId === activeTab) {
        return;
      }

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
    handleOpenNotification,
    handleNotificationKeyDown,
    handleTabChange,
  };
}