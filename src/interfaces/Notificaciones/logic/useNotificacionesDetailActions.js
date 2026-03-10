import { useCallback, useMemo, useState } from "react";

import useDetailSelection from "../../../shared/hooks/useDetailSelection";
import { usePostInteraction } from "../../../shared/contexts/PostInteractionContext";

export default function useNotificacionesDetailActions({ postsById }) {
  const { closeFeedSelection } = usePostInteraction();
  const { selectedId: selectedPostId, setSelectedId: setSelectedPostId, openDetail, closeDetail } =
    useDetailSelection();
  const [selectedCommentId, setSelectedCommentId] = useState(null);

  const selectedPost = useMemo(() => {
    if (!selectedPostId) {
      return null;
    }

    return postsById.get(String(selectedPostId)) ?? null;
  }, [postsById, selectedPostId]);

  const handleOpenNotification = useCallback(
    (notification) => {
      if (!notification || notification.type === "foros") {
        return;
      }

      const postId = notification.targetPostId ? String(notification.targetPostId) : null;
      if (!postId || !postsById.has(postId)) {
        return;
      }

      openDetail(postId);
      setSelectedCommentId(notification.targetCommentId ?? null);
    },
    [openDetail, postsById]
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
    closeFeedSelection?.();
    closeDetail();
    setSelectedCommentId(null);
  }, [closeDetail, closeFeedSelection]);

  const handleTabChange = useCallback(
    ({ tabId, activeTab, scrollContainerRef }) => {
      if (tabId === activeTab) {
        return;
      }

      setSelectedPostId(null);
      setSelectedCommentId(null);

      const node = scrollContainerRef.current;
      if (node) {
        const previousBehavior = node.style.scrollBehavior;
        node.style.scrollBehavior = "auto";
        node.scrollTop = 0;
        node.style.scrollBehavior = previousBehavior;
      }
    },
    [setSelectedPostId]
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
