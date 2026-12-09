import { useEffect, useRef, useState } from "react";
import { UI_TIMING } from "@/config/timing.config";

const HIGHLIGHT_DURATION_MS = UI_TIMING.deepLinkHighlightMs;

function logDeepLinkError(target, error) {
  // eslint-disable-next-line no-console
  console.warn(`Unable to load ${target} for a post deep link`, error);
}

/**
 * Opens a comment or reply deep-linked from a notification, then scrolls to and
 * briefly highlights the reply.
 *
 * A target outside the loaded comment pages is requested once through
 * `loadCommentThread`, which does not depend on pagination limits. If the reply
 * is still missing afterwards (it lies beyond the thread window the backend
 * returns), the replies are paginated until it is found.
 */
export function usePostDetailDeepLinkTarget({
  targetCommentId,
  targetReplyId,
  newsId,
  comments,
  repliesPaginationByCommentId,
  selectedCommentId,
  loadCommentThread,
  loadNextRepliesPage,
  scrollRef,
}) {
  const scrolledRef = useRef({ newsId: null, replyId: null });
  const requestedKeyRef = useRef(null);
  const [settledKey, setSettledKey] = useState(null);
  const commentKey = targetCommentId ? String(targetCommentId) : null;
  const replyKey = targetReplyId ? String(targetReplyId) : null;
  const requestKey = newsId && commentKey ? `${newsId}:${commentKey}:${replyKey ?? ""}` : null;
  const targetComment = commentKey
    ? (comments ?? []).find((comment) => String(comment.id ?? comment._id) === commentKey) ?? null
    : null;
  const replyIsLoaded = Boolean(
    replyKey && targetComment?.replies?.some((reply) => String(reply.id ?? reply._id) === replyKey)
  );
  const targetIsReady = Boolean(targetComment) && (!replyKey || replyIsLoaded);
  const repliesState = commentKey ? repliesPaginationByCommentId?.[commentKey] : null;
  const repliesHasMore = repliesState
    ? Boolean(repliesState.hasMore)
    : Boolean(targetComment?.hasMoreReplies);
  const repliesIsLoading = Boolean(repliesState?.isLoading);
  const repliesFailed = Boolean(repliesState?.error);

  useEffect(() => {
    if (!requestKey || targetIsReady || requestedKeyRef.current === requestKey) return;
    if (typeof loadCommentThread !== "function") return;

    requestedKeyRef.current = requestKey;
    let request;
    try {
      request = Promise.resolve(loadCommentThread({ commentId: commentKey, replyId: replyKey }));
    } catch (error) {
      request = Promise.reject(error);
    }

    request
      .then((thread) => {
        // Without route parameters nothing was requested; allow a later retry.
        if (!thread) requestedKeyRef.current = null;
      })
      .catch((error) => logDeepLinkError("the comment thread", error))
      .finally(() => setSettledKey(requestKey));
  }, [commentKey, loadCommentThread, replyKey, requestKey, targetIsReady]);

  useEffect(() => {
    if (!replyKey || !targetComment || replyIsLoaded || settledKey !== requestKey) return;
    if (String(selectedCommentId) !== String(targetComment.id ?? targetComment._id)) return;
    if (!repliesHasMore || repliesIsLoading || repliesFailed) return;
    if (typeof loadNextRepliesPage !== "function") return;

    Promise.resolve(loadNextRepliesPage()).catch((error) => logDeepLinkError("replies", error));
  }, [
    loadNextRepliesPage,
    replyIsLoaded,
    replyKey,
    repliesFailed,
    repliesHasMore,
    repliesIsLoading,
    requestKey,
    selectedCommentId,
    settledKey,
    targetComment,
  ]);

  useEffect(() => {
    if (!replyKey || !replyIsLoaded) return;
    if (String(selectedCommentId) !== String(targetComment?.id ?? targetComment?._id)) return;

    const last = scrolledRef.current;
    const postKey = newsId == null ? null : String(newsId);
    if (last.newsId === postKey && last.replyId === replyKey) return;

    const root = scrollRef?.current;
    if (!root || typeof root.querySelectorAll !== "function") return;

    const frame = requestAnimationFrame(() => {
      const target = Array.from(root.querySelectorAll("[data-reply-id]"))
        .find((element) => element.getAttribute("data-reply-id") === replyKey);
      if (!target) return;

      scrolledRef.current = { newsId: postKey, replyId: replyKey };
      target.scrollIntoView?.({ behavior: "smooth", block: "center" });
      if (typeof target.animate === "function") {
        target.animate(
          [
            { backgroundColor: "color-mix(in srgb, var(--color-brand-primary) 18%, transparent)" },
            { backgroundColor: "transparent" },
          ],
          { duration: HIGHLIGHT_DURATION_MS, easing: "ease-out" }
        );
      }
    });

    return () => cancelAnimationFrame(frame);
  }, [newsId, replyIsLoaded, replyKey, scrollRef, selectedCommentId, targetComment]);
}

export default usePostDetailDeepLinkTarget;
