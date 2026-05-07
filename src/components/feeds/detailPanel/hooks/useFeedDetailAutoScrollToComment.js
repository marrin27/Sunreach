import { useEffect, useRef } from "react";

/**
 * Auto-scrolls the selected comment into view once per news/comment target.
 *
 * Missing roots or comment elements are no-ops. The last target ref prevents
 * duplicate scrolls to the same destination under React StrictMode.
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
