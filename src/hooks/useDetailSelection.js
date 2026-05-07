import { useCallback, useState } from "react";
import { useFeedInteraction } from "@/components/feeds/behavior/context/FeedInteractionContext";

/**
 * Manages detail selection state (news/opinion detail panel).
 * 
 * Supports two modes:
 * - Route-based: delegates to openFeedDetail (routes to detail views)
 * - Local state: manages selectedId and conversationMode in component state
 * 
 * Returns both state values and action methods for controlling the detail panel.
 * 
 * @param {Object} config - Configuration object
 * @param {string} [config.initialSelectedId=null] - Initial selected entity ID
 * @param {string} [config.initialConversationMode='comentarios'] - Initial conversation mode ('comentarios' or 'discursion')
 * @param {boolean} [config.routeFirst=true] - If true, prefer route-based detail (openFeedDetail); if false, use local state
 * @returns {Object} State and action object
 */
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
