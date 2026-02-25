import { useEffect, useRef } from "react";

/**
 * Contrato:
 * - Entradas: `selectedCommentId`, refs externos (`scrollRef`) e ids de entidad (`currentPostId`/`resolvedPostId`).
 * - Salida: no retorna valor; aplica auto-scroll al comentario seleccionado cuando corresponde.
 * - Casos borde:
 *   - Sin root (`scrollRef.current`): no-op.
 *   - Sin target (`[data-comment-id]`): no-op.
 *   - React StrictMode: protegido por `lastAutoScrollCommentRef` para evitar dobles scroll al mismo destino.
 */
export function useFeedDetailAutoScrollToComment({ selectedCommentId, currentPostId, resolvedPostId, scrollRef }) {
  const lastAutoScrollCommentRef = useRef({ postId: null, commentId: null });

  useEffect(() => {
    if (!selectedCommentId) return;

    const postId = currentPostId ?? resolvedPostId ?? null;
    const lastScroll = lastAutoScrollCommentRef.current;
    if (lastScroll.postId === postId && lastScroll.commentId === selectedCommentId) return;

    const root = scrollRef?.current;
    if (!root) return;

    requestAnimationFrame(() => {
      const target = root.querySelector(`[data-comment-id="${selectedCommentId}"]`);
      if (!target) return;
      target.scrollIntoView({ behavior: "smooth", block: "center" });
      lastAutoScrollCommentRef.current = { postId, commentId: selectedCommentId };
    });
  }, [currentPostId, resolvedPostId, scrollRef, selectedCommentId]);
}

export default useFeedDetailAutoScrollToComment;
