import { useCallback, useState } from "react";

const FEED_DEBUG_PREFIX = "[feed-debug][detail-selection]";

function logFeedDebug(step, payload) {
  if (process.env.NODE_ENV === "production") return;
  console.log(`${FEED_DEBUG_PREFIX} ${step}`, payload);
}

export function useDetailSelection({
  initialSelectedId = null,
  initialConversationMode = "comentarios",
} = {}) {
  const [selectedId, setSelectedId] = useState(initialSelectedId);
  const [detailConversationMode, setDetailConversationMode] = useState(initialConversationMode);

  const openDetail = useCallback((id, options = {}) => {
    const nextMode = options?.conversationMode === "discursion" ? "discursion" : "comentarios";
    logFeedDebug("openDetail", {
      id,
      options,
      nextMode,
    });
    setSelectedId(id ?? null);
    setDetailConversationMode(nextMode);
  }, []);

  const openDiscussion = useCallback((id) => {
    logFeedDebug("openDiscussion", {
      id,
    });
    setSelectedId(id ?? null);
    setDetailConversationMode("discursion");
  }, []);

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
