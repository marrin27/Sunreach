import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { formatRelativeTime } from "../../../../shared/utils/date";
import useModalState from "../../../../shared/hooks/useModalState";
import { useFeedback } from "../../../../shared/contexts/FeedbackContext";
import { useThreadNoticeVisuals } from "./useThreadNoticeVisuals";
import { DISCUSSION_INTENT_OPTIONS } from "../utils/feedDetailConstants";
import { normalizeReplyDraft, buildReplyTargetKey } from "../utils/replyUtils";
import {
  buildAggregatedViewerMediaItems,
  buildInlineMediaItems,
  resolveViewerMediaIndex,
} from "../utils/inlineMediaViewer";
import {
  getMediaValidationMessage,
  validateMediaFile,
} from "../../../../shared/utils/mediaValidation";
import { CURRENT_PROFILE_HANDLE, normalizeProfileHandle } from "../../../../shared/data/profiles";

const CURRENT_USER_INITIALS = "TU";
const CURRENT_USER_AVATAR_URL =
  "https://images.unsplash.com/photo-1521737604893-d14cc237f11d?auto=format&fit=crop&w=200&q=80";

export function useFeedDetailController({
  resolvedPost,
  panelProps,
  onMediaSelect,
  onCreateComment,
  onPostUpdate,
  onEditPost,
  visibilityRootRef,
}) {
  const {
    resolvedAllowDiscussion,
    initialConversationMode,
    initialSelectedCommentId,
    autoFocusComposer,
    isCompact,
    onBack,
  } = panelProps;

  const containerRef = useRef(null);
  const inlineComposerRef = useRef(null);
  const commentComposerRef = useRef(null);
  const scrollRef = useRef(null);
  const activeItemRef = useRef(null);
  const activeItemKeyRef = useRef(null);
  const lastAutoScrollCommentRef = useRef({ postId: null, commentId: null });

  const [currentPost, setCurrentPost] = useState(resolvedPost ?? null);
  const [inlineCommentValue, setInlineCommentValue] = useState("");
  const [isSubmittingInlineComment, setIsSubmittingInlineComment] = useState(false);
  const [conversationMode, setConversationMode] = useState(initialConversationMode);
  const [commentOrder, setCommentOrder] = useState("recientes");
  const [selectedCommentId, setSelectedCommentId] = useState(initialSelectedCommentId ?? null);
  const [discussionIntent, setDiscussionIntent] = useState("aclarar");
  const [discussionAttachments, setDiscussionAttachments] = useState({ media: [], links: [] });
  const [discussionError, setDiscussionError] = useState(false);
  const [isAddingDiscussionLink, setIsAddingDiscussionLink] = useState(false);
  const [discussionLinkDraft, setDiscussionLinkDraft] = useState("");
  const [replyDrafts, setReplyDrafts] = useState({});
  const [localReplies, setLocalReplies] = useState({});
  const [commentReactions, setCommentReactions] = useState({});
  const [replyReactions, setReplyReactions] = useState({});
  const [isComposerInView, setIsComposerInView] = useState(true);
  const [threadNotice, setThreadNotice] = useState(null);
  const [visibilityRootEl, setVisibilityRootEl] = useState(null);
  const [visibilityRootMargin, setVisibilityRootMargin] = useState("0px 0px 0px 0px");
  const [isThreadNoticeDocked, setIsThreadNoticeDocked] = useState(false);
  const [inlineViewerState, setInlineViewerState] = useState({
    isOpen: false,
    mediaItems: [],
    activeIndex: 0,
    mediaPlaybackState: {},
    item: null,
    showComments: false,
  });

  const { showFeedback } = useFeedback();
  const {
    isOpen: isReplyModalOpen,
    openModal: openReplyModal,
    closeModal: closeReplyModal,
  } = useModalState();
  const { threadNoticeBarRef, handleThreadNoticeVisuals, resetThreadNoticeVisuals } =
    useThreadNoticeVisuals({
      threadNotice,
      isThreadNoticeDocked,
      onDockedChange: setIsThreadNoticeDocked,
    });

  const scrollKey = `post-detail-scroll:${currentPost?.id ?? "unknown"}`;
  const isDiscussionMode = resolvedAllowDiscussion && conversationMode === "discursion";

  const normalizedCurrentHandle = normalizeProfileHandle(CURRENT_PROFILE_HANDLE);
  const normalizedPostHandle = normalizeProfileHandle(currentPost?.handle, currentPost?.id);
  const isCurrentUserPost = normalizedPostHandle && normalizedPostHandle === normalizedCurrentHandle;
  const shouldShowEditShortcut = isCurrentUserPost && typeof onEditPost === "function";

  const focusInlineComposer = useCallback(() => {
    if (!inlineComposerRef?.current) return;
    inlineComposerRef.current.scrollIntoView({ behavior: "smooth", block: "center" });
    inlineComposerRef.current.focus?.();
  }, []);

  const persistScrollPosition = useCallback(() => {
    const el = scrollRef.current;
    if (!el) return;
    sessionStorage.setItem(scrollKey, String(el.scrollTop ?? 0));
  }, [scrollKey]);

  const handleThreadNoticeDismiss = useCallback(() => {
    setSelectedCommentId(null);
    setThreadNotice(null);
    setIsThreadNoticeDocked(false);
    resetThreadNoticeVisuals();
  }, [resetThreadNoticeVisuals]);

  const setActiveItemRef = useCallback((node) => {
    if (node) activeItemRef.current = node;
  }, []);

  const handleOpenReplyModal = useCallback(() => openReplyModal(), [openReplyModal]);
  const handleCloseReplyModal = useCallback(() => closeReplyModal(), [closeReplyModal]);
  const handleReplySubmit = useCallback(() => closeReplyModal(), [closeReplyModal]);

  useLayoutEffect(() => {
    const rootEl = visibilityRootRef?.current ?? scrollRef.current;
    setVisibilityRootEl(rootEl);
    if (!rootEl || !containerRef.current) return;
    const computed = getComputedStyle(containerRef.current);
    const headerHeight = parseFloat(computed.getPropertyValue("--post-detail-header-height")) || 64;
    const layoutOffset = parseFloat(computed.getPropertyValue("--layout-offset")) || 0;
    const occludedTop = headerHeight + layoutOffset + 4;
    setVisibilityRootMargin(`${-occludedTop}px 0px 0px 0px`);
  }, [currentPost?.id, visibilityRootRef]);

  useEffect(() => {
    const targetEl = commentComposerRef.current;
    if (!targetEl) return undefined;
    const observer = new IntersectionObserver(
      ([entry]) => setIsComposerInView(entry.isIntersecting),
      { root: visibilityRootRef?.current ?? null, threshold: 0 }
    );
    observer.observe(targetEl);
    return () => observer.disconnect();
  }, [currentPost?.id, visibilityRootRef]);

  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    const saved = sessionStorage.getItem(scrollKey);
    if (saved !== null) {
      const y = Number(saved);
      if (!Number.isNaN(y)) el.scrollTop = y;
    }
    return () => persistScrollPosition();
  }, [persistScrollPosition, scrollKey]);

  useLayoutEffect(() => {
    if (isCompact) return;
    const node = containerRef.current;
    if (!node) return;
    const updateHeaderBounds = () => {
      const rect = node.getBoundingClientRect();
      node.style.setProperty("--post-detail-header-left", `${rect.left}px`);
      node.style.setProperty("--post-detail-header-width", `${rect.width}px`);
    };
    updateHeaderBounds();
    window.addEventListener("resize", updateHeaderBounds);
    return () => window.removeEventListener("resize", updateHeaderBounds);
  }, [isCompact]);

  useEffect(() => {
    const nextMode = initialConversationMode === "discursion" ? "discursion" : "comentarios";
    setCurrentPost(resolvedPost ?? null);
    setInlineCommentValue("");
    setConversationMode(nextMode);
    setIsSubmittingInlineComment(false);
    setCommentOrder("recientes");
    setSelectedCommentId(initialSelectedCommentId ?? null);
    setDiscussionIntent("aclarar");
    setDiscussionAttachments({ media: [], links: [] });
    setDiscussionError(false);
    setIsAddingDiscussionLink(false);
    setDiscussionLinkDraft("");
    setReplyDrafts({});
    setLocalReplies({});
    setCommentReactions({});
    setReplyReactions({});
    setThreadNotice(null);
    if (autoFocusComposer && nextMode === "discursion") {
      requestAnimationFrame(() => focusInlineComposer());
    }
  }, [autoFocusComposer, focusInlineComposer, initialConversationMode, initialSelectedCommentId, resolvedPost]);

  useEffect(() => {
    if (!selectedCommentId) return setThreadNotice(null);
    if (threadNotice?.commentId && threadNotice.commentId !== selectedCommentId) setThreadNotice(null);
  }, [selectedCommentId, threadNotice?.commentId]);

  useEffect(() => {
    const commentMap = {};
    const replyMap = {};
    (currentPost?.comments ?? []).forEach((comment) => {
      commentMap[comment.id] = {
        likes: comment.likes ?? 0,
        dislikes: comment.dislikes ?? 0,
        liked: false,
        disliked: false,
      };
      const combinedReplies = [...(comment.replies ?? []), ...(localReplies[comment.id] ?? [])];
      combinedReplies.forEach((reply) => {
        replyMap[`${comment.id}:${reply.id}`] = {
          likes: reply.likes ?? 0,
          dislikes: reply.dislikes ?? 0,
          liked: false,
          disliked: false,
        };
      });
    });
    setCommentReactions((prev) => {
      const next = {};
      Object.entries(commentMap).forEach(([key, base]) => {
        next[key] = prev[key] ?? base;
      });
      return next;
    });
    setReplyReactions((prev) => {
      const next = {};
      Object.entries(replyMap).forEach(([key, base]) => {
        next[key] = prev[key] ?? base;
      });
      return next;
    });
  }, [currentPost, localReplies]);

  useEffect(() => {
    if (conversationMode === "discursion") setSelectedCommentId(null);
  }, [conversationMode]);

  useEffect(() => {
    if (!resolvedAllowDiscussion && conversationMode !== "comentarios") {
      setConversationMode("comentarios");
    }
  }, [resolvedAllowDiscussion, conversationMode]);

  useEffect(() => {
    if (conversationMode !== "discursion") {
      setDiscussionError(false);
      return;
    }
    const hasEvidence =
      (Array.isArray(discussionAttachments?.media) && discussionAttachments.media.length > 0) ||
      (Array.isArray(discussionAttachments?.links) && discussionAttachments.links.length > 0);
    if (hasEvidence && discussionError) setDiscussionError(false);
  }, [conversationMode, discussionAttachments, discussionError]);

  const toggleCommentReaction = useCallback((commentId, target) => {
    setCommentReactions((prev) => {
      const current = prev[commentId] ?? { likes: 0, dislikes: 0, liked: false, disliked: false };
      const next = { ...prev };
      if (target === "like") {
        const liked = !current.liked;
        const disliked = liked && current.disliked ? false : current.disliked;
        next[commentId] = {
          ...current,
          liked,
          likes: Math.max((current.likes ?? 0) + (liked ? 1 : -1), 0),
          disliked,
          dislikes: disliked ? Math.max((current.dislikes ?? 0) - 1, 0) : current.dislikes ?? 0,
        };
        return next;
      }
      if (target === "dislike") {
        const disliked = !current.disliked;
        const liked = disliked && current.liked ? false : current.liked;
        next[commentId] = {
          ...current,
          disliked,
          dislikes: Math.max((current.dislikes ?? 0) + (disliked ? 1 : -1), 0),
          liked,
          likes: liked ? Math.max((current.likes ?? 0) - 1, 0) : current.likes ?? 0,
        };
        return next;
      }
      return prev;
    });
  }, []);

  const toggleReplyReaction = useCallback((commentId, replyId, target) => {
    const key = `${commentId}:${replyId}`;
    setReplyReactions((prev) => {
      const current = prev[key] ?? { likes: 0, dislikes: 0, liked: false, disliked: false };
      const next = { ...prev };
      if (target === "like") {
        const liked = !current.liked;
        const disliked = liked && current.disliked ? false : current.disliked;
        next[key] = {
          ...current,
          liked,
          likes: Math.max((current.likes ?? 0) + (liked ? 1 : -1), 0),
          disliked,
          dislikes: disliked ? Math.max((current.dislikes ?? 0) - 1, 0) : current.dislikes ?? 0,
        };
        return next;
      }
      if (target === "dislike") {
        const disliked = !current.disliked;
        const liked = disliked && current.liked ? false : current.liked;
        next[key] = {
          ...current,
          disliked,
          dislikes: Math.max((current.dislikes ?? 0) + (disliked ? 1 : -1), 0),
          liked,
          likes: liked ? Math.max((current.likes ?? 0) - 1, 0) : current.likes ?? 0,
        };
        return next;
      }
      return prev;
    });
  }, []);

  const mapCommentMediaItems = useCallback((comment) => {
    if (!comment) return [];
    const mediaSources = [];
    if (comment.media) {
      const mediaUrl = typeof comment.media === "string" ? comment.media : comment.media.url;
      if (mediaUrl) {
        mediaSources.push({
          id: `${comment.id ?? "comment"}-media-main`,
          url: mediaUrl,
          alt: comment.media?.alt ?? "Contenido relacionado con el comentario",
          type: comment.media?.type ?? "image",
          poster: comment.media?.poster ?? comment.media?.thumbnail ?? comment.media?.previewUrl,
          aspectRatio: comment.media?.aspectRatio ?? null,
          objectFit: comment.media?.objectFit ?? null,
        });
      }
    }
    if (Array.isArray(comment.attachments?.media)) {
      comment.attachments.media.forEach((item, index) => {
        const url =
          (typeof item === "string" && item) ||
          item?.url ||
          item?.previewUrl ||
          item?.src ||
          item?.thumbnail;
        if (!url) return;
        mediaSources.push({
          id: item?.id ?? `${comment.id ?? "comment"}-attachment-${index}`,
          url,
          alt: item?.alt ?? "Contenido relacionado con el comentario",
          type: item?.type ?? "image",
          poster: item?.poster ?? item?.thumbnail ?? item?.previewUrl,
          aspectRatio: item?.aspectRatio ?? null,
          objectFit: item?.objectFit ?? null,
        });
      });
    }
    return mediaSources;
  }, []);

  const updateReplyDraftForTarget = useCallback((commentId, value, target) => {
    const normalizedValue = normalizeReplyDraft(value, target);
    const targetKey = buildReplyTargetKey(target);
    setReplyDrafts((prev) => {
      const current = prev[commentId] ?? { value: "", targetKey: null };
      if (current.value === normalizedValue && current.targetKey === targetKey) return prev;
      return { ...prev, [commentId]: { value: normalizedValue, targetKey } };
    });
  }, []);

  const handleReplyTargetSelect = useCallback((target) => {
    if (!target?.commentId) return;
    const currentValue = replyDrafts[target.commentId]?.value ?? "";
    updateReplyDraftForTarget(target.commentId, currentValue, target);
  }, [replyDrafts, updateReplyDraftForTarget]);

  const handleCommentSelect = useCallback((commentId) => {
    if (!commentId || commentId === selectedCommentId) return setSelectedCommentId(null);
    if (conversationMode === "discursion") return;
    setSelectedCommentId(commentId);
  }, [conversationMode, selectedCommentId]);

  const handleBackClick = useCallback(() => {
    persistScrollPosition();
    if (typeof onBack === "function") return onBack(currentPost);
    if (window.history.length > 1) return window.history.back();
    window.location.assign("/");
  }, [currentPost, onBack, persistScrollPosition]);

  const handleConversationModeToggle = useCallback(() => {
    if (!resolvedAllowDiscussion) return;
    setConversationMode((previous) => (previous === "discursion" ? "comentarios" : "discursion"));
    setDiscussionError(false);
  }, [resolvedAllowDiscussion]);

  const handleCommentOrderChange = useCallback((nextOrder) => {
    setCommentOrder(nextOrder === "top" ? "top" : "recientes");
  }, []);

  const handleDiscussionLinkToggle = useCallback(() => {
    setIsAddingDiscussionLink((previous) => !previous);
  }, []);

  const handleDiscussionLinkConfirm = useCallback(() => {
    const value = discussionLinkDraft.trim();
    if (!value) return;
    setDiscussionAttachments((previous) => ({ ...previous, links: [...(previous.links ?? []), value] }));
    setDiscussionLinkDraft("");
    setIsAddingDiscussionLink(false);
    setDiscussionError(false);
  }, [discussionLinkDraft]);

  const handleDiscussionMediaRemove = useCallback((mediaId) => {
    setDiscussionAttachments((previous) => ({
      ...previous,
      media: (previous.media ?? []).filter((item) => item.id !== mediaId),
    }));
  }, []);

  const handleDiscussionLinkRemove = useCallback((index) => {
    setDiscussionAttachments((previous) => ({
      ...previous,
      links: (previous.links ?? []).filter((_, linkIndex) => linkIndex !== index),
    }));
  }, []);

  const handleInlineCommentSubmit = useCallback(async (event, sourcePost) => {
    event?.preventDefault?.();
    const basePost = sourcePost ?? currentPost;
    const targetPostId = basePost?.id;
    const trimmedValue = (inlineCommentValue ?? "").trim();
    if (!targetPostId || !trimmedValue) return;

    const nextMode = resolvedAllowDiscussion ? conversationMode : "comentarios";
    const isDiscussion = resolvedAllowDiscussion && nextMode === "discursion";
    const attachmentPayload = discussionAttachments;
    const intentPayload = discussionIntent;
    const hasEvidence =
      !isDiscussion ||
      (Array.isArray(attachmentPayload?.media) && attachmentPayload.media.length > 0) ||
      (Array.isArray(attachmentPayload?.links) && attachmentPayload.links.length > 0);

    if (isDiscussion && (!hasEvidence || !intentPayload)) {
      setDiscussionError(true);
      return;
    }

    setIsSubmittingInlineComment(true);
    try {
      let newComment = null;
      if (typeof onCreateComment === "function") {
        newComment = await onCreateComment(targetPostId, {
          text: trimmedValue,
          mode: nextMode,
          intent: isDiscussion ? intentPayload : undefined,
          attachments: isDiscussion ? attachmentPayload : undefined,
        });
      }
      if (!newComment) {
        newComment = {
          id: `local-comment-${Date.now()}`,
          text: trimmedValue,
          postedAt: new Date().toISOString(),
          mode: nextMode,
          intent: isDiscussion ? intentPayload : undefined,
          attachments: isDiscussion ? attachmentPayload : undefined,
          replies: [],
        };
      }
      const updatedPost = {
        ...basePost,
        comments: [...(basePost.comments ?? []), newComment],
        stats: basePost.stats
          ? { ...basePost.stats, replies: (basePost.stats.replies ?? 0) + 1 }
          : basePost.stats,
      };
      setCurrentPost(updatedPost);
      onPostUpdate?.(updatedPost);
      setInlineCommentValue("");
      setDiscussionAttachments({ media: [], links: [] });
      setDiscussionError(false);
      setDiscussionIntent("aclarar");
    } finally {
      setIsSubmittingInlineComment(false);
    }
  }, [conversationMode, currentPost, discussionAttachments, discussionIntent, inlineCommentValue, onCreateComment, onPostUpdate, resolvedAllowDiscussion]);

  const handleDiscussionFilesSelected = useCallback(async (event) => {
    const files = Array.from(event?.target?.files ?? []);
    if (!files.length) return;
    const remainingSlots = Math.max(4 - (discussionAttachments.media?.length ?? 0), 0);
    if (remainingSlots <= 0) return;

    const validationResults = await Promise.all(
      files.map(async (file) => {
        try {
          const result = await validateMediaFile(file);
          return { file, ...result };
        } catch {
          return { file, isValid: false, reason: "format" };
        }
      })
    );

    const validFiles = validationResults.filter((result) => result.isValid).slice(0, remainingSlots);
    const invalidFiles = validationResults.filter((result) => !result.isValid);
    invalidFiles.forEach((result) => showFeedback?.({ message: getMediaValidationMessage(result.file, result.reason) }));

    const selectedItems = validFiles.map((result, index) => {
      const previewUrl = URL.createObjectURL(result.file);
      const isVideo = result.file.type?.startsWith("video");
      return {
        id: `discussion-media-${Date.now()}-${index}`,
        url: previewUrl,
        previewUrl,
        type: isVideo ? "video" : "image",
        name: result.file.name,
        aspectRatio: result.aspectRatio ?? null,
        objectFit: result.objectFit ?? null,
      };
    });

    setDiscussionAttachments((previous) => ({
      ...previous,
      media: [...(previous.media ?? []), ...selectedItems],
    }));
    setDiscussionError(false);
    if (event?.target) event.target.value = "";
  }, [discussionAttachments.media?.length, showFeedback]);

  const allComments = useMemo(() => currentPost?.comments ?? [], [currentPost]);
  const filteredComments = useMemo(() => {
    if (!resolvedAllowDiscussion) return allComments;
    if (conversationMode === "discursion") return allComments.filter((comment) => comment.mode === "discursion");
    return allComments.filter((comment) => comment.mode !== "discursion");
  }, [allComments, resolvedAllowDiscussion, conversationMode]);

  const orderedComments = useMemo(() => {
    const base = [...filteredComments];
    if (commentOrder === "top") {
      return base.sort((a, b) => {
        const aScore = (a.likes ?? 0) - (a.dislikes ?? 0);
        const bScore = (b.likes ?? 0) - (b.dislikes ?? 0);
        if (bScore !== aScore) return bScore - aScore;
        const aReplies = (a.replies?.length ?? 0) + (localReplies[a.id]?.length ?? 0);
        const bReplies = (b.replies?.length ?? 0) + (localReplies[b.id]?.length ?? 0);
        if (bReplies !== aReplies) return bReplies - aReplies;
        return new Date(b.postedAt ?? 0).getTime() - new Date(a.postedAt ?? 0).getTime();
      });
    }
    return base.sort((a, b) => new Date(b.postedAt ?? 0).getTime() - new Date(a.postedAt ?? 0).getTime());
  }, [commentOrder, filteredComments, localReplies]);

  const replyCollections = useMemo(() => {
    const collections = {};
    (currentPost?.comments ?? []).forEach((comment) => {
      collections[comment.id] = [...(comment.replies ?? []), ...(localReplies[comment.id] ?? [])].map((reply) => ({
        ...reply,
        relativeTime: (reply.postedAt || reply.time) ? formatRelativeTime(reply.postedAt ?? reply.time) : reply.relativeTime,
      }));
    });
    return collections;
  }, [currentPost, localReplies]);

  const selectedComment = useMemo(
    () => orderedComments.find((comment) => comment.id === selectedCommentId) ?? null,
    [orderedComments, selectedCommentId]
  );
  const selectedReplies = useMemo(
    () => (selectedCommentId ? replyCollections[selectedCommentId] ?? [] : []),
    [replyCollections, selectedCommentId]
  );

  useEffect(() => {
    if (selectedCommentId && selectedReplies?.length) {
      setThreadNotice({ commentId: selectedCommentId, displayName: selectedComment?.displayName ?? "" });
    } else {
      setThreadNotice(null);
    }
  }, [selectedCommentId, selectedReplies?.length, selectedComment?.displayName]);

  const preparedComments = useMemo(
    () =>
      orderedComments.map((comment) => {
        const mergedReplies = replyCollections[comment.id] ?? comment.replies ?? [];
        const attachmentCount = (comment.attachments?.media?.length ?? 0) + (comment.attachments?.links?.length ?? 0);
        const resolvedDate = comment.postedAt ?? comment.time;
        const relativeTime = resolvedDate ? formatRelativeTime(resolvedDate) : comment.relativeTime;
        return {
          ...comment,
          replies: mergedReplies,
          attachmentCount,
          mediaItems: mapCommentMediaItems(comment),
          relativeTime,
          time: relativeTime ?? comment.relativeTime ?? comment.time,
        };
      }),
    [orderedComments, replyCollections, mapCommentMediaItems]
  );

  const hasDiscussionEvidence = useMemo(() => {
    if (!isDiscussionMode) return true;
    return (
      (Array.isArray(discussionAttachments?.media) && discussionAttachments.media.length > 0) ||
      (Array.isArray(discussionAttachments?.links) && discussionAttachments.links.length > 0)
    );
  }, [discussionAttachments, isDiscussionMode]);

  const composerPlaceholder = isDiscussionMode ? "Escribe una aportación pública" : "Escribe un comentario público…";
  const composerAriaLabel = isDiscussionMode ? "Añade una discursión con evidencias" : "Escribe un comentario público";
  const composerSubmitLabel = isDiscussionMode ? "Aportar" : isSubmittingInlineComment ? "Comentando..." : "Comentar";

  const isComposerSubmitDisabled =
    isSubmittingInlineComment || !inlineCommentValue.trim() || (isDiscussionMode && !hasDiscussionEvidence);

  const buildDetailInlineMediaItems = useCallback((entry, entryIndex = 0) => buildInlineMediaItems(entry, entryIndex), []);
  const buildDetailAggregatedViewerMediaItems = useCallback((targetPost) => buildAggregatedViewerMediaItems(targetPost), []);

  const postPages = useMemo(() => {
    if (Array.isArray(currentPost?.pages)) return currentPost.pages;
    if (Array.isArray(resolvedPost?.pages)) return resolvedPost.pages;
    return [];
  }, [currentPost?.pages, resolvedPost?.pages]);

  const handleInlineMediaSelect = useCallback((payload = {}) => {
    setInlineViewerState((previous) => {
      if (!previous.mediaItems.length) return previous;
      const explicitIndex = Number.isFinite(payload?.mediaIndex)
        ? payload.mediaIndex
        : Number.isFinite(payload?.localIndex)
          ? payload.localIndex
          : null;
      let nextIndex = explicitIndex ?? -1;
      if (nextIndex < 0 && payload?.id) nextIndex = previous.mediaItems.findIndex((m) => m.id === payload.id);
      if (nextIndex < 0 && payload?.url) nextIndex = previous.mediaItems.findIndex((m) => m.url === payload.url);
      if (nextIndex < 0 || nextIndex >= previous.mediaItems.length) return previous;
      return { ...previous, activeIndex: nextIndex };
    });
  }, []);

  const handleInlineMediaClick = useCallback((targetPost, entryIndex, payload = {}) => {
    if (typeof onMediaSelect === "function") return onMediaSelect(payload);
    const viewerSourcePost = currentPost ?? resolvedPost ?? targetPost;
    const viewerMediaItems = buildDetailAggregatedViewerMediaItems(viewerSourcePost);
    if (!viewerMediaItems.length) return;
    const entryMediaItems = buildDetailInlineMediaItems(targetPost, entryIndex);
    const nextIndex = resolveViewerMediaIndex({ viewerMediaItems, payload, entryMediaItems });
    setInlineViewerState({
      isOpen: true,
      mediaItems: viewerMediaItems,
      activeIndex: nextIndex,
      mediaPlaybackState: {},
      item: viewerSourcePost ?? null,
      showComments: false,
    });
  }, [buildDetailAggregatedViewerMediaItems, buildDetailInlineMediaItems, currentPost, onMediaSelect, resolvedPost]);

  useEffect(() => {
    if (!panelProps?.activeMediaKey) {
      activeItemKeyRef.current = null;
      return;
    }
    if (activeItemKeyRef.current === panelProps.activeMediaKey) return;
    activeItemKeyRef.current = panelProps.activeMediaKey;

    const target = activeItemRef.current;
    if (!target) return;

    const root = visibilityRootRef?.current ?? scrollRef.current;
    if (!root) return;

    const rootRect =
      root === window ? { top: 0, bottom: window.innerHeight } : root.getBoundingClientRect();
    const targetRect = target.getBoundingClientRect();
    const isFullyVisible = targetRect.top >= rootRect.top && targetRect.bottom <= rootRect.bottom;

    if (!isFullyVisible) {
      target.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }
  }, [panelProps?.activeMediaKey, visibilityRootRef]);

  useEffect(() => {
    if (!selectedCommentId) return;

    const postId = currentPost?.id ?? resolvedPost?.id ?? null;
    const lastScroll = lastAutoScrollCommentRef.current;
    if (lastScroll.postId === postId && lastScroll.commentId === selectedCommentId) return;

    const root = scrollRef.current;
    if (!root) return;

    requestAnimationFrame(() => {
      const target = root.querySelector(`[data-comment-id="${selectedCommentId}"]`);
      if (!target) return;
      target.scrollIntoView({ behavior: "smooth", block: "center" });
      lastAutoScrollCommentRef.current = { postId, commentId: selectedCommentId };
    });
  }, [currentPost?.id, resolvedPost?.id, selectedCommentId]);

  const discussionShortcutProps = shouldShowEditShortcut
    ? { showEditShortcut: true, onEditPost }
    : resolvedAllowDiscussion
      ? { showDiscussionShortcut: true, onOpenDiscussion: handleOpenReplyModal }
      : {};

  return {
    state: {
      currentPost,
      inlineCommentValue,
      isSubmittingInlineComment,
      conversationMode,
      commentOrder,
      selectedCommentId,
      discussionIntent,
      discussionAttachments,
      discussionError,
      isAddingDiscussionLink,
      discussionLinkDraft,
      commentReactions,
      replyReactions,
      isComposerInView,
      threadNotice,
      visibilityRootEl,
      visibilityRootMargin,
      isThreadNoticeDocked,
      inlineViewerState,
      isReplyModalOpen,
    },
    actions: {
      setInlineCommentValue,
      setDiscussionIntent,
      setDiscussionLinkDraft,
      setInlineViewerState,
      setActiveItemRef,
      handleBackClick,
      handleOpenReplyModal,
      handleCloseReplyModal,
      handleReplySubmit,
      handleThreadNoticeDismiss,
      handleConversationModeToggle,
      handleCommentOrderChange,
      handleCommentSelect,
      handleReplyTargetSelect,
      handleDiscussionFilesSelected,
      handleDiscussionLinkToggle,
      handleDiscussionLinkConfirm,
      handleDiscussionMediaRemove,
      handleDiscussionLinkRemove,
      handleInlineCommentSubmit,
      toggleCommentReaction,
      toggleReplyReaction,
      handleInlineMediaSelect,
      handleInlineMediaClick,
    },
    derived: {
      discussionIntentOptions: DISCUSSION_INTENT_OPTIONS,
      currentUserAvatarUrl: CURRENT_USER_AVATAR_URL,
      currentUserInitials: CURRENT_USER_INITIALS,
      isDiscussionMode,
      hasDiscussionEvidence,
      composerPlaceholder,
      composerAriaLabel,
      composerSubmitLabel,
      isComposerSubmitDisabled,
      preparedComments,
      selectedComment,
      selectedReplies,
      postPages,
      discussionShortcutProps,
      buildDetailInlineMediaItems,
    },
    refs: {
      containerRef,
      inlineComposerRef,
      commentComposerRef,
      scrollRef,
      threadNoticeBarRef,
      focusInlineComposer,
      handleThreadNoticeVisuals,
    },
  };
}

export default useFeedDetailController;
