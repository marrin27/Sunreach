import { useCallback, useMemo, useState } from "react";

import { buildTargetKey, EMPTY_REPLIES, resolveRelativeTimestamp } from "./threadUtils";

/**
 * Manages comment-thread selection and inline reply composer state for feed cards.
 *
 * The hook normalizes timestamp fields into the legacy display shape expected by
 * comment renderers while keeping reply drafts keyed by their comment/reply
 * target. It does not mutate the source comment list.
 *
 * @param {Object} options - Comment thread inputs and callbacks.
 * @param {Array<Object>} [options.comments=[]] - Comments attached to the feed item.
 * @param {Object|null} [options.selectedComment] - Externally selected comment snapshot.
 * @param {string|null} [options.selectedCommentId] - Selected comment id.
 * @param {Array<Object>} [options.selectedReplies] - Replies for the selected comment.
 * @param {Function} [options.onSelectComment] - Called when the active comment changes.
 * @param {Function} [options.onReplySelect] - Called when a reply target is opened.
 * @returns {Object} Normalized comments, active thread state, draft state, and handlers.
 */
export function useFeedItemComments({
  comments = [],
  selectedComment,
  selectedCommentId,
  selectedReplies,
  onSelectComment,
  onReplySelect,
}) {
  const [activeReplyTarget, setActiveReplyTarget] = useState(null);
  const [replyDrafts, setReplyDrafts] = useState({});
  const [repliedTargets, setRepliedTargets] = useState({});

  const normalizeReplies = useCallback(
    (replyList = []) =>
      replyList.map((reply) => {
        const { relativeTime, time } = resolveRelativeTimestamp(reply);
        return {
          ...reply,
          relativeTime,
          time,
        };
      }),
    []
  );

  const normalizeComment = useCallback(
    (comment) => {
      if (!comment) return null;
      const { relativeTime, time } = resolveRelativeTimestamp(comment);
      return {
        ...comment,
        relativeTime,
        time,
        replies: normalizeReplies(comment.replies ?? []),
      };
    },
    [normalizeReplies]
  );

  const normalizedComments = useMemo(
    () => comments.map((comment) => normalizeComment(comment)),
    [comments, normalizeComment]
  );

  const normalizedSelectedComment = useMemo(
    () => (selectedComment ? normalizeComment(selectedComment) : null),
    [normalizeComment, selectedComment]
  );

  const normalizedSelectedReplies = useMemo(
    () => normalizeReplies(selectedReplies ?? EMPTY_REPLIES),
    [normalizeReplies, selectedReplies]
  );

  const activeComment = useMemo(() => {
    if (normalizedSelectedComment) return normalizedSelectedComment;
    if (!selectedCommentId) return null;
    return normalizedComments.find((comment) => comment.id === selectedCommentId) ?? null;
  }, [normalizedComments, normalizedSelectedComment, selectedCommentId]);

  const activeCommentId = activeComment?.id ?? null;

  const getRepliesForComment = useCallback(
    (comment) => {
      if (!comment) return [];
      if (activeCommentId === comment.id && normalizedSelectedReplies.length > 0) {
        return normalizedSelectedReplies;
      }
      return Array.isArray(comment.replies) ? comment.replies : [];
    },
    [activeCommentId, normalizedSelectedReplies]
  );

  const activeThreadReplies = useMemo(() => {
    if (!activeCommentId || !activeComment) return [];
    return getRepliesForComment(activeComment);
  }, [activeComment, activeCommentId, getRepliesForComment]);

  const handleCommentSelect = useCallback(
    (commentId) => {
      if (!onSelectComment) return;
      if (!commentId || activeCommentId === commentId) {
        onSelectComment(null);
        return;
      }
      onSelectComment(commentId);
    },
    [activeCommentId, onSelectComment]
  );

  const isTargetReplied = useCallback(
    (target) => Boolean(repliedTargets[buildTargetKey(target)]),
    [repliedTargets]
  );

  const handleOpenReplyComposer = useCallback(
    (target) => {
      if (!target?.commentId) return;
      setActiveReplyTarget((previous) => {
        if (previous && buildTargetKey(previous) === buildTargetKey(target)) {
          return null;
        }
        return target;
      });
      const key = buildTargetKey(target);
      setReplyDrafts((prev) => ({
        ...prev,
        [key]: prev[key] ?? "",
      }));
      onReplySelect?.(target);
    },
    [onReplySelect]
  );

  const handleReplyDraftChange = useCallback((target, value) => {
    const key = buildTargetKey(target);
    setReplyDrafts((prev) => ({
      ...prev,
      [key]: value,
    }));
  }, []);

  const handleReplyDraftSubmit = useCallback(
    (target) => {
      const key = buildTargetKey(target);
      const text = (replyDrafts[key] ?? "").trim();
      if (!text) return;

      setReplyDrafts((prev) => ({
        ...prev,
        [key]: "",
      }));
      setRepliedTargets((prev) => ({
        ...prev,
        [key]: true,
      }));
      setActiveReplyTarget(null);
    },
    [replyDrafts]
  );

  return {
    activeComment,
    activeCommentId,
    activeReplyTarget,
    activeThreadReplies,
    getRepliesForComment,
    handleCommentSelect,
    handleOpenReplyComposer,
    handleReplyDraftChange,
    handleReplyDraftSubmit,
    isTargetReplied,
    normalizedComments,
    normalizedSelectedReplies,
    replyDrafts,
    setActiveReplyTarget,
  };
}
