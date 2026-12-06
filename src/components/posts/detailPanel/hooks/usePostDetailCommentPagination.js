import { useCallback, useState } from "react";
import { useAutomaticPagination, mergeUniquePageItems } from "@/features/posts/pagination";
import {
  fetchPostCommentRepliesPage,
  fetchPostParentCommentsPage,
} from "@/features/posts/repositories/postPaginationApi";

/**
 * Owns cursor-based pagination for a post detail panel's parent comments and
 * per-comment replies: pagination state, page loaders, and the automatic
 * (intersection-observer-driven) pagination sentinels.
 *
 * @param {Object} config - Pagination config.
 * @param {Object|null} config.currentNews - Current (possibly locally updated) post entity.
 * @param {Function} config.setCurrentNews - Setter for the parent's currentNews state, used to merge loaded pages.
 * @param {Object|null} config.resolvedNews - Original resolved post entity, used as a fallback for postRouteParams.
 * @param {string|null} config.selectedCommentId - Currently selected/threaded comment id, if any.
 * @param {Object|null} config.selectedComment - The selected comment object, used as a pagination fallback.
 * @param {string} config.conversationMode - Current conversation mode; parent-comment pagination pauses in "contribution" mode.
 * @param {React.RefObject<HTMLElement>} config.scrollContainerRef - Scroll container used as the intersection-observer root.
 * @returns {Object} Pagination state, sentinel refs, and a resetForNews helper.
 */
export function usePostDetailCommentPagination({
  currentNews,
  setCurrentNews,
  resolvedNews,
  selectedCommentId,
  selectedComment,
  conversationMode,
  scrollContainerRef,
}) {
  const [parentCommentsPagination, setParentCommentsPagination] = useState({
    nextCursor: null,
    hasMore: false,
    isLoading: false,
    error: null,
  });
  const [repliesPaginationByCommentId, setRepliesPaginationByCommentId] = useState({});

  const postRouteParams = currentNews?.postRouteParams ?? resolvedNews?.postRouteParams ?? null;

  const selectedCommentPagination = selectedCommentId
    ? repliesPaginationByCommentId[selectedCommentId] ?? {
        nextCursor: selectedComment?.repliesNextCursor ?? null,
        hasMore: Boolean(selectedComment?.hasMoreReplies),
        isLoading: false,
        error: null,
      }
    : null;

  const loadNextParentCommentsPage = useCallback(async ({ cursor } = {}) => {
    if (!postRouteParams || parentCommentsPagination.isLoading || !parentCommentsPagination.hasMore) {
      return;
    }

    setParentCommentsPagination((previous) => ({
      ...previous,
      isLoading: true,
      error: null,
    }));

    try {
      const page = await fetchPostParentCommentsPage(postRouteParams, {
        cursor: cursor ?? parentCommentsPagination.nextCursor,
      });

      setCurrentNews((previous) => {
        if (!previous) return previous;
        return {
          ...previous,
          comments: mergeUniquePageItems(previous.comments ?? [], page.items, (comment) => comment?._id ?? comment?.id),
          parentCommentsNextCursor: page.nextCursor,
          hasMoreParentComments: page.hasMore,
        };
      });

      setParentCommentsPagination({
        nextCursor: page.nextCursor,
        hasMore: page.hasMore,
        isLoading: false,
        error: null,
      });
    } catch (error) {
      setParentCommentsPagination((previous) => ({
        ...previous,
        isLoading: false,
        error,
      }));
      throw error;
    }
  }, [postRouteParams, parentCommentsPagination.hasMore, parentCommentsPagination.isLoading, parentCommentsPagination.nextCursor, setCurrentNews]);

  const loadNextRepliesPage = useCallback(async ({ cursor } = {}) => {
    const commentId = selectedCommentId;
    const pagination = commentId ? repliesPaginationByCommentId[commentId] : null;
    if (!postRouteParams || !commentId || pagination?.isLoading || !pagination?.hasMore) {
      return;
    }

    setRepliesPaginationByCommentId((previous) => ({
      ...previous,
      [commentId]: {
        ...(previous[commentId] ?? {}),
        isLoading: true,
        error: null,
      },
    }));

    try {
      const page = await fetchPostCommentRepliesPage(postRouteParams, commentId, {
        cursor: cursor ?? pagination.nextCursor,
      });

      setCurrentNews((previous) => {
        if (!previous) return previous;
        return {
          ...previous,
          comments: (previous.comments ?? []).map((comment) => {
            if (String(comment.id) !== String(commentId)) return comment;
            return {
              ...comment,
              replies: mergeUniquePageItems(comment.replies ?? [], page.items, (reply) => reply?._id ?? reply?.id),
              repliesNextCursor: page.nextCursor,
              hasMoreReplies: page.hasMore,
            };
          }),
        };
      });

      setRepliesPaginationByCommentId((previous) => ({
        ...previous,
        [commentId]: {
          nextCursor: page.nextCursor,
          hasMore: page.hasMore,
          isLoading: false,
          error: null,
        },
      }));
    } catch (error) {
      setRepliesPaginationByCommentId((previous) => ({
        ...previous,
        [commentId]: {
          ...(previous[commentId] ?? {}),
          isLoading: false,
          error,
        },
      }));
      throw error;
    }
  }, [postRouteParams, repliesPaginationByCommentId, selectedCommentId, setCurrentNews]);

  const parentCommentsPaginationObserver = useAutomaticPagination({
    enabled: Boolean(postRouteParams && parentCommentsPagination.nextCursor) && conversationMode !== "contribution",
    hasMore: parentCommentsPagination.hasMore,
    isLoading: parentCommentsPagination.isLoading,
    cursor: parentCommentsPagination.nextCursor,
    loadNextPage: loadNextParentCommentsPage,
    root: scrollContainerRef,
  });

  const repliesPaginationObserver = useAutomaticPagination({
    enabled: Boolean(postRouteParams && selectedCommentId && selectedCommentPagination?.nextCursor),
    hasMore: Boolean(selectedCommentPagination?.hasMore),
    isLoading: Boolean(selectedCommentPagination?.isLoading),
    cursor: selectedCommentPagination?.nextCursor ?? null,
    loadNextPage: loadNextRepliesPage,
    root: scrollContainerRef,
  });

  const resetForNews = useCallback((nextResolvedNews) => {
    // Cursor state belongs to the resolved post identity. Resetting here prevents
    // a comment page from the previous entity from being requested or merged.
    setParentCommentsPagination({
      nextCursor: nextResolvedNews?.parentCommentsNextCursor ?? null,
      hasMore: Boolean(nextResolvedNews?.hasMoreParentComments),
      isLoading: false,
      error: null,
    });
    setRepliesPaginationByCommentId(
      (nextResolvedNews?.comments ?? []).reduce((acc, comment) => {
        if (!comment?.id) return acc;
        acc[comment.id] = {
          nextCursor: comment.repliesNextCursor ?? null,
          hasMore: Boolean(comment.hasMoreReplies),
          isLoading: false,
          error: null,
        };
        return acc;
      }, {})
    );
  }, []);

  return {
    parentCommentsPagination,
    repliesPaginationByCommentId,
    parentCommentsPaginationObserver,
    repliesPaginationObserver,
    resetForNews,
  };
}

export default usePostDetailCommentPagination;