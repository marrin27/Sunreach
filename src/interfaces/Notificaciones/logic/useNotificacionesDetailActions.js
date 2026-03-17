import { useCallback, useMemo, useState } from "react";

import { useFeedInteraction } from "../../../shared/contexts/FeedInteractionContext";

function logNotificationsDebug(step, payload) {
  if (process.env.NODE_ENV === "production") return;
  console.log("[viewport-debug][notifications] " + step, payload);
}

export default function useNotificacionesDetailActions({
  detailOrigin,
  postsById,
  rememberSnapshot,
  selectedFeedSelection,
  setActiveTab,
}) {
  const { closeFeedDetail, openFeedDetail } = useFeedInteraction();
  const [selectedCommentId, setSelectedCommentId] = useState(null);
  const selectedPostId = selectedFeedSelection?.id ?? null;
  const selectedEntityType = selectedFeedSelection?.type ?? null;

  const selectedPost = useMemo(() => {
    if (!selectedPostId || !["post", "news"].includes(selectedEntityType)) {
      return null;
    }

    return postsById.get(String(selectedPostId)) ?? null;
  }, [postsById, selectedEntityType, selectedPostId]);

  const handleOpenNotification = useCallback(
    (notification) => {
      logNotificationsDebug("open-notification:input", { notification });

      if (!notification || notification.type === "foros") {
        logNotificationsDebug("open-notification:skip", { reason: "invalid-or-foros", notification });
        return;
      }

      const postId = notification.targetPostId ? String(notification.targetPostId) : null;
      if (!postId || !postsById.has(postId)) {
        logNotificationsDebug("open-notification:skip", {
          reason: "missing-post",
          postId,
          hasInMap: postsById.has(postId),
        });
        return;
      }

      const post = postsById.get(postId);
      rememberSnapshot?.();
      logNotificationsDebug("open-notification:navigate", {
        postId,
        targetCommentId: notification.targetCommentId ?? null,
        entityType: "news",
      });
      openFeedDetail?.({ entityType: "news", entity: post });
      setSelectedCommentId(notification.targetCommentId ?? null);
    },
    [openFeedDetail, postsById, rememberSnapshot]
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
      selectedPostId: null,
      selectedOpinionId: null,
      selectedNewsId: null,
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
  }, [closeFeedDetail, detailOrigin, rememberSnapshot]);

  const handleTabChange = useCallback(
    ({ tabId, activeTab, scrollContainerRef }) => {
      if (tabId === activeTab) {
        return;
      }

      setSelectedCommentId(null);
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
    selectedPost,
    selectedCommentId,
    handleOpenNotification,
    handleNotificationKeyDown,
    handleCloseDetail,
    handleTabChange,
  };
}
