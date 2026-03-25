import { useEffect, useRef } from "react";

/**
 * Contrato:
 * - Entradas: `selectedCommentId`, refs externos (`scrollRef`) e ids de entidad (`currentNewsId`/`resolvedNewsId`).
 * - Salida: no retorna valor; aplica auto-scroll al comentario seleccionado cuando corresponde.
 * - Casos borde:
 *   - Sin root (`scrollRef.current`): no-op.
 *   - Sin target (`[data-comment-id]`): no-op.
 *   - React StrictMode: protegido por `lastAutoScrollCommentRef` para evitar dobles scroll al mismo destino.
 */
export function useFeedDetailAutoScrollToComment({ selectedCommentId, currentNewsId, resolvedNewsId, scrollRef }) {
  const lastAutoScrollCommentRef = useRef({ newsId: null, commentId: null });

  useEffect(() => {
    if (!selectedCommentId) return;

    const newsId = currentNewsId ?? resolvedNewsId ?? null;
    const lastScroll = lastAutoScrollCommentRef.current;
    if (lastScroll.newsId === newsId && lastScroll.commentId === selectedCommentId) return;

    const root = scrollRef?.current;
    if (!root) return;

    requestAnimationFrame(() => {
      const target = root.querySelector(`[data-comment-id="${selectedCommentId}"]`);
      if (!target) return;
      target.scrollIntoView({ behavior: "smooth", block: "center" });
      lastAutoScrollCommentRef.current = { newsId, commentId: selectedCommentId };
    });
  }, [currentNewsId, resolvedNewsId, scrollRef, selectedCommentId]);
}

export default useFeedDetailAutoScrollToComment;
