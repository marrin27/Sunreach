import { useCallback, useState } from "react";

export function useDetailSelection({
  initialSelectedId = null,
  initialConversationMode = "comentarios",
} = {}) {
  const [selectedId, setSelectedId] = useState(initialSelectedId);
  const [detailConversationMode, setDetailConversationMode] = useState(initialConversationMode);

  const openDetail = useCallback((id) => {
    setSelectedId(id ?? null);
    setDetailConversationMode("comentarios");
  }, []);

  const openDiscussion = useCallback((id) => {
    setSelectedId(id ?? null);
    setDetailConversationMode("discursion");
  }, []);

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
