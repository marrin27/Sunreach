import { useCallback, useState } from "react";
import { useFeedInteraction } from "../contexts/FeedInteractionContext";

const FEED_DEBUG_PREFIX = "[feed-debug][detail-selection]";

function logFeedDebug(step, payload) {
  if (process.env.NODE_ENV === "production") return;
  console.log(`${FEED_DEBUG_PREFIX} ${step}`, payload);
}

const FEED_DEBUG_PREFIX = "[feed-debug][detail-selection]";

function logFeedDebug(step, payload) {
  if (process.env.NODE_ENV === "production") return;
  console.log(`${FEED_DEBUG_PREFIX} ${step}`, payload);
}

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
      logFeedDebug("openDetail:route-first-skip-local", {
        id,
        options,
        nextMode,
      });
      return;
    }

    logFeedDebug("openDetail", {
      id,
      options,
      nextMode,
    });
    setSelectedId(id ?? null);
    setDetailConversationMode(nextMode);
  }, [shouldUseRouteDetail]);

  const openDiscussion = useCallback((id) => {
    if (shouldUseRouteDetail) {
      logFeedDebug("openDiscussion:route-first-skip-local", {
        id,
      });
      return;
    }

    logFeedDebug("openDiscussion", {
      id,
    });
    setSelectedId(id ?? null);
    setDetailConversationMode("discursion");
  }, [shouldUseRouteDetail]);

  const closeDetail = useCallback(() => {
    logFeedDebug("closeDetail", {
      reason: "manual-close",
    });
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
