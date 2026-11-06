import { useCallback, useMemo, useState } from "react";

/**
 * Owns the "add news to a list" flow: target list, previewed news and the
 * conversation mode chosen for the contribution.
 *
 * The target list is stored by id and resolved through `getListById`, so the
 * flow never keeps a stale copy of a list that may be edited while adding news.
 * The flow is transient UI state and is not included in route snapshots.
 *
 * @param {Object} params - Flow dependencies.
 * @param {(listId: string) => Object|null} params.getListById Resolves a list by id.
 * @param {Function} params.closeListMenu Closes the contextual list menu.
 * @returns {Object} Flow state and handlers.
 */
export default function useAddNewsFlow({ getListById, closeListMenu }) {
  const [targetListId, setTargetListId] = useState(null);
  const [previewNews, setPreviewNews] = useState(null);
  const [conversationMode, setConversationMode] = useState("comments");

  const start = useCallback(
    (list) => {
      const listId = typeof list === "string" ? list : (list?.routeId ?? list?.id ?? null);
      if (!listId) return;
      closeListMenu();
      setTargetListId(listId);
      setPreviewNews(null);
      setConversationMode("comments");
    },
    [closeListMenu]
  );

  const close = useCallback(() => {
    setTargetListId(null);
    setPreviewNews(null);
    setConversationMode("comments");
  }, []);

  const preview = useCallback((news, mode) => {
    setPreviewNews(news);
    setConversationMode(mode === "contribution" ? "contribution" : "comments");
  }, []);

  const closePreview = useCallback(() => {
    setPreviewNews(null);
    setConversationMode("comments");
  }, []);

  const targetList = targetListId ? getListById(targetListId) ?? null : null;

  return useMemo(
    () => ({
      targetList,
      targetListId,
      previewNews,
      conversationMode,
      start,
      close,
      preview,
      closePreview,
    }),
    [close, closePreview, conversationMode, preview, previewNews, start, targetList, targetListId]
  );
}
