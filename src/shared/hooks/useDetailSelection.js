import { useCallback, useState } from "react";
import { useFeedInteraction } from "../contexts/FeedInteractionContext";

export function useDetailSelection({
  initialSelectedId = null,
  initialConversationMode = "comentarios",
  routeFirst = true,
} = {}) {
  const { openFeedDetail } = useFeedInteraction();
  const [selectedId, setSelectedId] = useState(initialSelectedId);
  const [detailConversationMode, setDetailConversationMode] = useState(initialConversationMode);

  const shouldUseRouteDetail = routeFirst && typeof openFeedDetail === "function";

  const openDetail = useCallback((id, options = {}) => {
    const nextMode = options?.conversationMode === "discursion" ? "discursion" : "comentarios";
    if (shouldUseRouteDetail) {
      return;
    }
    setSelectedId(id ?? null);
    setDetailConversationMode(nextMode);
  }, [shouldUseRouteDetail]);

  const openDiscussion = useCallback((id) => {
    if (shouldUseRouteDetail) {
      return;
    }
    setSelectedId(id ?? null);
    setDetailConversationMode("discursion");
  }, [shouldUseRouteDetail]);

  const closeDetail = useCallback(() => {
    setSelectedId(null);
    setDetailConversationMode("comentarios");
  }, []);

  return {
    selectedId,
    setSelectedId,
    detailConversationMode,
    setDetailConversationMode,
    openDetail,
    openDiscussion,
    closeDetail,
  };
}

export default useDetailSelection;
