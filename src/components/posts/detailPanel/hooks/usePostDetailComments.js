import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { mapCommentMediaItems, resolveRelativeTimestamp } from "../../comments/hooks/threadUtils";
import { toPublishedTimestamp } from "@/contracts/dateResolution";

const DEFAULT_REACTION = { likes: 0, dislikes: 0, liked: false, disliked: false };

/**
 * Merges persisted and locally-created replies by parent comment id.
 *
 * This function combines replies from the backend (persisted) with replies created
 * during the current session (local). It ensures that local replies are included
 * in the UI immediately without waiting for server sync, while maintaining
 * proper timestamp resolution for display.
 *
 * @param {Array<Object>} [comments=[]] - Current news comments.
 * @param {Object<string, Array<Object>>} [localReplies={}] - Replies created during the session.
 * @returns {Object<string, Array<Object>>} Reply collections keyed by comment id.
 */
const buildReplyCollections = (comments = [], localReplies = {}) => {
  const collections = {};
  comments.forEach((comment) => {
    // Local replies are appended after persisted replies because they have no
    // backend position yet; keeping them last avoids pretending the saved thread
    // order has already changed.
    const mergedReplies = [...(comment.replies ?? []), ...(localReplies[comment.id] ?? [])];
    collections[comment.id] = mergedReplies.map((reply) => {
      // Replies can come from fixtures or session state, so normalize both
      // timestamp labels before the thread renderer receives them.
      const { relativeTime, time } = resolveRelativeTimestamp(reply);
      return {
        ...reply,
        relativeTime,
        time,
      };
    });
  });
  return collections;
};

/**
 * Manages comment ordering, selection, reply collections, and local reactions.
 *
 * The hook resets local comment state only when the current news id changes,
 * keeping user interactions stable across re-renders while still rehydrating
 * when the detail panel opens a different entity.
 *
 * @param {Object} config - Comment controller config.
 * @param {Object|null} config.currentNews - Active news/opinion-like entity.
 * @param {Object<string, Array<Object>>} config.localReplies - Session-local replies by comment id.
 * @param {boolean} config.resolvedAllowContribution - Whether contribution mode is enabled.
 * @param {string} config.conversationMode - Current conversation mode.
 * @param {string|null} [config.initialSelectedCommentId=null] - Initial selected comment id.
 * @param {Function} config.onReplySelect - Reply target selection handler.
 * @param {Function|null} config.renderReactionButtons - Optional reaction renderer.
 * @returns {Object} Prepared comments, selected thread data, reactions, and handlers.
 */
export function usePostDetailComments({
  currentNews,
  localReplies,
  resolvedAllowContribution,
  conversationMode,
  initialSelectedCommentId = null,
  onReplySelect,
  renderReactionButtons,
}) {
  const [commentOrder, setCommentOrder] = useState("recientes");
  const [selectedCommentId, setSelectedCommentId] = useState(initialSelectedCommentId ?? null);
  const [commentReactions, setCommentReactions] = useState({});
  const [replyReactions, setReplyReactions] = useState({});
  const previousNewsIdRef = useRef(currentNews?.id ?? null);

  useEffect(() => {
    const nextNewsId = currentNews?.id ?? null;
    if (previousNewsIdRef.current === nextNewsId) return;

    // Treat a news change as a new detail session. Parent re-renders may refresh
    // the entity object, but only identity changes should reset local thread state.
    previousNewsIdRef.current = nextNewsId;
    setCommentOrder("recientes");
    setSelectedCommentId(initialSelectedCommentId ?? null);
    setCommentReactions({});
    setReplyReactions({});
  }, [currentNews?.id, initialSelectedCommentId]);

  useEffect(() => {
    const comments = currentNews?.comments ?? [];

    setCommentReactions((prev) => {
      const next = {};
      let hasChanges = false;
      comments.forEach((comment) => {
        // Backend counts seed missing entries, but existing entries remain local
        // because optimistic likes/dislikes are owned by this detail session.
        const nextReaction = prev[comment.id] ?? {
          likes: comment.likes ?? 0,
          dislikes: comment.dislikes ?? 0,
          liked: false, // Local user state, not from backend
          disliked: false,
        };
        next[comment.id] = nextReaction;
        if (prev[comment.id] !== nextReaction) hasChanges = true;
      });

      // Removed comments must also prune reaction state; otherwise stale ids can
      // leak into the thread context after filters or entity updates.
      if (Object.keys(prev).length !== Object.keys(next).length) hasChanges = true;
      return hasChanges ? next : prev;
    });

    setReplyReactions((prev) => {
      const next = {};
      let hasChanges = false;
      comments.forEach((comment) => {
        const mergedReplies = [...(comment.replies ?? []), ...(localReplies[comment.id] ?? [])];
        const previousByComment = prev[comment.id] ?? {};
        next[comment.id] = mergedReplies.reduce((acc, reply) => {
          // Reply reactions are nested by parent comment so the selected thread
          // can read a compact subtree without scanning every reply in the news.
          const nextReaction = previousByComment[reply.id] ?? {
            likes: reply.likes ?? 0,
            dislikes: reply.dislikes ?? 0,
            liked: false,
            disliked: false,
          };
          acc[reply.id] = nextReaction;
          if (previousByComment[reply.id] !== nextReaction) hasChanges = true;
          return acc;
        }, {});

        if (Object.keys(previousByComment).length !== Object.keys(next[comment.id]).length) {
          hasChanges = true;
        }
      });

      if (Object.keys(prev).length !== Object.keys(next).length) hasChanges = true;
      return hasChanges ? next : prev;
    });
  }, [currentNews, localReplies]);

  useEffect(() => {
    if (conversationMode === "contribution") setSelectedCommentId(null);
  }, [conversationMode]);

  const allComments = useMemo(() => currentNews?.comments ?? [], [currentNews]);

  const filteredComments = useMemo(() => {
    if (!resolvedAllowContribution) return allComments;
    if (conversationMode === "contribution") return allComments.filter((comment) => comment.mode === "contribution");
    return allComments.filter((comment) => comment.mode !== "contribution");
  }, [allComments, conversationMode, resolvedAllowContribution]);

  const replyCollections = useMemo(
    () => buildReplyCollections(currentNews?.comments ?? [], localReplies),
    [currentNews?.comments, localReplies]
  );

  const orderedComments = useMemo(() => {
    const base = [...filteredComments];
    if (commentOrder === "top") {
      // "Top" uses deterministic ranking: reputation balance, conversation
      // activity, and age. The final tie-breaker prevents arbitrary reordering
      // when two comments have identical metrics.
      return base.sort((a, b) => {
        const aScore = (a.likes ?? 0) - (a.dislikes ?? 0);
        const bScore = (b.likes ?? 0) - (b.dislikes ?? 0);
        if (bScore !== aScore) return bScore - aScore;
        const aReplies = (a.replies?.length ?? 0) + (localReplies[a.id]?.length ?? 0);
        const bReplies = (b.replies?.length ?? 0) + (localReplies[b.id]?.length ?? 0);
        if (bReplies !== aReplies) return bReplies - aReplies;
        return toPublishedTimestamp(b) - toPublishedTimestamp(a);
      });
    }

    return base.sort((a, b) => toPublishedTimestamp(b) - toPublishedTimestamp(a));
  }, [commentOrder, filteredComments, localReplies]);

  const preparedComments = useMemo(
    () =>
      orderedComments.map((comment) => {
        const mergedReplies = replyCollections[comment.id] ?? comment.replies ?? [];
        // The backend total covers replies that are not loaded yet; replies
        // created in this session are not part of it, so they are added on top.
        const persistedRepliesCount = Math.max(comment.repliesCount ?? 0, comment.replies?.length ?? 0);
        const repliesCount = persistedRepliesCount + (localReplies[comment.id]?.length ?? 0);
        const attachmentCount = (comment.attachments?.media?.length ?? 0) + (comment.attachments?.links?.length ?? 0);
        const { relativeTime, time } = resolveRelativeTimestamp(comment);
        return {
          ...comment,
          replies: mergedReplies,
          repliesCount,
          attachmentCount,
          mediaItems: mapCommentMediaItems(comment),
          relativeTime,
          time,
        };
      }),
    [localReplies, orderedComments, replyCollections]
  );

  const selectedComment = useMemo(
    () => orderedComments.find((comment) => comment.id === selectedCommentId) ?? null,
    [orderedComments, selectedCommentId]
  );

  const selectedReplies = useMemo(
    () => (selectedCommentId ? replyCollections[selectedCommentId] ?? [] : []),
    [replyCollections, selectedCommentId]
  );

  const handleCommentOrderChange = useCallback((nextOrder) => {
    setCommentOrder(nextOrder === "top" ? "top" : "recientes");
  }, []);

  const handleCommentSelect = useCallback(
    (commentId) => {
      if (!commentId || commentId === selectedCommentId) {
        setSelectedCommentId(null);
        return;
      }
      if (conversationMode === "contribution") return;
      setSelectedCommentId(commentId);
    },
    [conversationMode, selectedCommentId]
  );

  const toggleCommentReaction = useCallback((commentId, target) => {
    setCommentReactions((prev) => {
      const current = prev[commentId] ?? DEFAULT_REACTION;
      if (target === "like") {
        const liked = !current.liked;
        const disliked = liked && current.disliked ? false : current.disliked;
        return {
          ...prev,
          [commentId]: {
            ...current,
            liked,
            likes: Math.max((current.likes ?? 0) + (liked ? 1 : -1), 0),
            disliked,
            dislikes: disliked ? Math.max((current.dislikes ?? 0) - 1, 0) : current.dislikes ?? 0,
          },
        };
      }
      if (target === "dislike") {
        const disliked = !current.disliked;
        const liked = disliked && current.liked ? false : current.liked;
        return {
          ...prev,
          [commentId]: {
            ...current,
            disliked,
            dislikes: Math.max((current.dislikes ?? 0) + (disliked ? 1 : -1), 0),
            liked,
            likes: liked ? Math.max((current.likes ?? 0) - 1, 0) : current.likes ?? 0,
          },
        };
      }
      return prev;
    });
  }, []);

  const toggleReplyReaction = useCallback((commentId, replyId, target) => {
    setReplyReactions((prev) => {
      const previousByComment = prev[commentId] ?? {};
      const current = previousByComment[replyId] ?? DEFAULT_REACTION;
      if (target === "like") {
        const liked = !current.liked;
        const disliked = liked && current.disliked ? false : current.disliked;
        return {
          ...prev,
          [commentId]: {
            ...previousByComment,
            [replyId]: {
              ...current,
              liked,
              likes: Math.max((current.likes ?? 0) + (liked ? 1 : -1), 0),
              disliked,
              dislikes: disliked ? Math.max((current.dislikes ?? 0) - 1, 0) : current.dislikes ?? 0,
            },
          },
        };
      }
      if (target === "dislike") {
        const disliked = !current.disliked;
        const liked = disliked && current.liked ? false : current.liked;
        return {
          ...prev,
          [commentId]: {
            ...previousByComment,
            [replyId]: {
              ...current,
              disliked,
              dislikes: Math.max((current.dislikes ?? 0) + (disliked ? 1 : -1), 0),
              liked,
              likes: liked ? Math.max((current.likes ?? 0) - 1, 0) : current.likes ?? 0,
            },
          },
        };
      }
      return prev;
    });
  }, []);

  const commentThreadContextValue = useMemo(
    () => ({
      selectedCommentId,
      selectedComment,
      selectedReplies,
      onSelectComment: handleCommentSelect,
      onReplySelect,
      commentReactions,
      replyReactions,
      onCommentLike: (commentId) => toggleCommentReaction(commentId, "like"),
      onCommentDislike: (commentId) => toggleCommentReaction(commentId, "dislike"),
      onReplyLike: (commentId, replyId) => toggleReplyReaction(commentId, replyId, "like"),
      onReplyDislike: (commentId, replyId) => toggleReplyReaction(commentId, replyId, "dislike"),
      renderReactionButtons,
    }),
    [
      commentReactions,
      handleCommentSelect,
      onReplySelect,
      renderReactionButtons,
      replyReactions,
      selectedComment,
      selectedCommentId,
      selectedReplies,
      toggleCommentReaction,
      toggleReplyReaction,
    ]
  );

  return {
    preparedComments,
    selectedComment,
    selectedReplies,
    selectedCommentId,
    commentOrder,
    commentReactions,
    replyReactions,
    commentThreadContextValue,
    handleCommentSelect,
    handleCommentOrderChange,
    toggleCommentReaction,
    toggleReplyReaction,
    setSelectedCommentId,
  };
}

export default usePostDetailComments;
