import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import useModalState from "../../../../shared/hooks/useModalState";
import { useFeedback } from "../../../../shared/contexts/FeedbackContext";
import { useThreadNoticeVisuals } from "./useThreadNoticeVisuals";
import { useFeedDetailComments } from "./useFeedDetailComments";
import { useFeedDetailVisibilityRoot } from "./useFeedDetailVisibilityRoot";
import { useFeedDetailAutoScrollToComment } from "./useFeedDetailAutoScrollToComment";
import { useFeedDetailActiveMediaAutoScroll } from "./useFeedDetailActiveMediaAutoScroll";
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
import { useMediaPlayback } from "../../../../shared/contexts/MediaPlaybackContext";
import useFeedRouteBridge from "../../../../shared/hooks/useFeedRouteBridge";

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
    routeMediaId = null,
    onMediaViewerRouteChange,
    onMediaViewerRouteClose,
  } = panelProps;

  const containerRef = useRef(null);
  const inlineComposerRef = useRef(null);
  const commentComposerRef = useRef(null);
  const scrollRef = useRef(null);
  const activeItemRef = useRef(null);
  const replyTargetSelectHandlerRef = useRef(null);
  const restoredScrollKeysRef = useRef(new Set());

  const [currentPost, setCurrentPost] = useState(resolvedPost ?? null);
  const [inlineCommentValue, setInlineCommentValue] = useState("");
  const [isSubmittingInlineComment, setIsSubmittingInlineComment] = useState(false);
  const [conversationMode, setConversationMode] = useState(initialConversationMode);
  const [discussionIntent, setDiscussionIntent] = useState("aclarar");
  const [discussionAttachments, setDiscussionAttachments] = useState({ media: [], links: [] });
  const [discussionError, setDiscussionError] = useState(false);
  const [isAddingDiscussionLink, setIsAddingDiscussionLink] = useState(false);
  const [discussionLinkDraft, setDiscussionLinkDraft] = useState("");
  const [replyDrafts, setReplyDrafts] = useState({});
  const [localReplies, setLocalReplies] = useState({});
  const [isComposerInView, setIsComposerInView] = useState(true);
  const [threadNotice, setThreadNotice] = useState(null);
  const [isThreadNoticeDocked, setIsThreadNoticeDocked] = useState(false);
  const [inlineViewerState, setInlineViewerState] = useState({
    isOpen: false,
    mediaItems: [],
    activeIndex: 0,
    item: null,
    showComments: false,
  });

  const { getPostPlaybackState, updateMediaPlaybackState: updatePostMediaPlaybackState } =
    useMediaPlayback();

  const handleReplyTargetSelectFromThread = useCallback((target) => {
    replyTargetSelectHandlerRef.current?.(target);
  }, []);

  const commentDetails = useFeedDetailComments({
    currentPost,
    localReplies,
    resolvedAllowDiscussion,
    conversationMode,
    initialSelectedCommentId,
    onReplySelect: handleReplyTargetSelectFromThread,
    renderReactionButtons: null,
  });

  const {
    handleCommentOrderChange,
    setSelectedCommentId,
    selectedCommentId,
  } = commentDetails;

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

  const { visibilityRootEl, visibilityRootMargin } = useFeedDetailVisibilityRoot({
    postId: currentPost?.id,
    visibilityRootRef,
    scrollRef,
    containerRef,
  });

  const mediaRouteBridge = useFeedRouteBridge({
    selectedPostId: currentPost?.id ?? resolvedPost?.id ?? null,
    scrollContainerRef: scrollRef,
    fallbackDetailPath: (postId) => `/post/${postId}`,
    shouldRestoreScroll: (path) => path.startsWith("/post/"),
  });
  const effectiveRouteMediaId = routeMediaId ?? mediaRouteBridge.routeMediaId ?? null;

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
  }, [resetThreadNoticeVisuals, setSelectedCommentId]);

  const setActiveItemRef = useCallback((node) => {
    if (node) activeItemRef.current = node;
  }, []);

  const handleOpenReplyModal = useCallback(() => openReplyModal(), [openReplyModal]);
  const handleCloseReplyModal = useCallback(() => closeReplyModal(), [closeReplyModal]);
  const handleReplySubmit = useCallback(() => closeReplyModal(), [closeReplyModal]);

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

    if (!restoredScrollKeysRef.current.has(scrollKey)) {
      restoredScrollKeysRef.current.add(scrollKey);

      const storedValue = sessionStorage.getItem(scrollKey);
      const parsedScrollTop =
        storedValue == null ? null : Number.parseFloat(storedValue);

      if (Number.isFinite(parsedScrollTop)) {
        requestAnimationFrame(() => {
          if (scrollRef.current) {
            scrollRef.current.scrollTop = parsedScrollTop;
          }
        });
      }
    }

    const handleScroll = () => {
      persistScrollPosition();
    };

    el.addEventListener("scroll", handleScroll, { passive: true });

    return () => {
      el.removeEventListener("scroll", handleScroll);
      persistScrollPosition();
    };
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
    handleCommentOrderChange("recientes");
    setSelectedCommentId(null);
    setDiscussionIntent("aclarar");
    setDiscussionAttachments({ media: [], links: [] });
    setDiscussionError(false);
    setIsAddingDiscussionLink(false);
    setDiscussionLinkDraft("");
    setReplyDrafts({});
    setLocalReplies({});
    setThreadNotice(null);
    if (autoFocusComposer && nextMode === "discursion") {
      requestAnimationFrame(() => focusInlineComposer());
    }
  }, [
    autoFocusComposer,
    focusInlineComposer,
    handleCommentOrderChange,
    initialConversationMode,
    initialSelectedCommentId,
    resolvedPost,
    setSelectedCommentId,
  ]);

  useEffect(() => {
    if (!selectedCommentId) return setThreadNotice(null);
    if (threadNotice?.commentId && threadNotice.commentId !== selectedCommentId) {
      setThreadNotice(null);
    }
  }, [selectedCommentId, threadNotice?.commentId]);

  useEffect(() => {
    if (conversationMode === "discursion") setSelectedCommentId(null);
  }, [conversationMode, setSelectedCommentId]);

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

  replyTargetSelectHandlerRef.current = handleReplyTargetSelect;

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

  const handleOpenContributionSection = useCallback(() => {
    if (!resolvedAllowDiscussion) return;
    setConversationMode("discursion");
    setDiscussionError(false);
    requestAnimationFrame(() => {
      if (!scrollRef.current) return;
      scrollRef.current.scrollTo({ top: 0, behavior: "smooth" });
    });
  }, [resolvedAllowDiscussion]);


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

  useEffect(() => {
    if (commentDetails.selectedCommentId && commentDetails.selectedReplies?.length) {
      setThreadNotice({
        commentId: commentDetails.selectedCommentId,
        displayName: commentDetails.selectedComment?.displayName ?? "",
      });
    } else {
      setThreadNotice(null);
    }
  }, [
    commentDetails.selectedComment?.displayName,
    commentDetails.selectedCommentId,
    commentDetails.selectedReplies?.length,
  ]);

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
      const selectedMediaItem = previous.mediaItems[nextIndex];
      if (selectedMediaItem?.id) {
        if (typeof onMediaViewerRouteChange === "function") onMediaViewerRouteChange(selectedMediaItem.id);
        else mediaRouteBridge.handleMediaViewerRouteChange(selectedMediaItem.id);
      }
      return { ...previous, activeIndex: nextIndex };
    });
  }, [mediaRouteBridge.handleMediaViewerRouteChange, onMediaViewerRouteChange]);

  const handleInlineMediaClick = useCallback((targetPost, entryIndex, payload = {}) => {
    if (typeof onMediaSelect === "function") return onMediaSelect(payload);
    const viewerSourcePost = currentPost ?? resolvedPost ?? targetPost;
    const viewerMediaItems = buildDetailAggregatedViewerMediaItems(viewerSourcePost);
    if (!viewerMediaItems.length) return;
    const entryMediaItems = buildDetailInlineMediaItems(targetPost, entryIndex);
    const nextIndex = resolveViewerMediaIndex({ viewerMediaItems, payload, entryMediaItems });
    const selectedMediaItem = viewerMediaItems[nextIndex] ?? null;
    if (selectedMediaItem?.id) {
      if (typeof onMediaViewerRouteChange === "function") onMediaViewerRouteChange(selectedMediaItem.id);
      else mediaRouteBridge.handleMediaViewerRouteChange(selectedMediaItem.id);
    }
    setInlineViewerState(() => ({
      isOpen: true,
      mediaItems: viewerMediaItems,
      activeIndex: nextIndex,
      item: viewerSourcePost ?? null,
      showComments: false,
    }));
  }, [buildDetailAggregatedViewerMediaItems, buildDetailInlineMediaItems, currentPost, mediaRouteBridge.handleMediaViewerRouteChange, onMediaSelect, onMediaViewerRouteChange, resolvedPost]);

  const handleInlineViewerClose = useCallback(() => {
    if (typeof onMediaViewerRouteClose === "function") {
      onMediaViewerRouteClose();
    } else {
      mediaRouteBridge.handleMediaViewerRouteClose();
    }

    setInlineViewerState((previous) => ({ ...previous, isOpen: false, showComments: false }));
  }, [mediaRouteBridge.handleMediaViewerRouteClose, onMediaViewerRouteClose]);

  const handleInlineViewerNext = useCallback(() => {
    setInlineViewerState((previous) => {
      if (!previous.mediaItems.length) return previous;
      const nextIndex = (previous.activeIndex + 1) % previous.mediaItems.length;
      const selectedMediaItem = previous.mediaItems[nextIndex];
      if (selectedMediaItem?.id) {
        if (typeof onMediaViewerRouteChange === "function") onMediaViewerRouteChange(selectedMediaItem.id);
        else mediaRouteBridge.handleMediaViewerRouteChange(selectedMediaItem.id);
      }
      return { ...previous, activeIndex: nextIndex };
    });
  }, [mediaRouteBridge.handleMediaViewerRouteChange, onMediaViewerRouteChange]);

  const handleInlineViewerPrevious = useCallback(() => {
    setInlineViewerState((previous) => {
      if (!previous.mediaItems.length) return previous;
      const nextIndex = (previous.activeIndex - 1 + previous.mediaItems.length) % previous.mediaItems.length;
      const selectedMediaItem = previous.mediaItems[nextIndex];
      if (selectedMediaItem?.id) {
        if (typeof onMediaViewerRouteChange === "function") onMediaViewerRouteChange(selectedMediaItem.id);
        else mediaRouteBridge.handleMediaViewerRouteChange(selectedMediaItem.id);
      }
      return { ...previous, activeIndex: nextIndex };
    });
  }, [mediaRouteBridge.handleMediaViewerRouteChange, onMediaViewerRouteChange]);

  const updateInlineViewerMediaPlaybackState = useCallback((mediaId, payload = {}) => {
    const postId = currentPost?.id ?? resolvedPost?.id;
    if (!mediaId || !postId) return;
    updatePostMediaPlaybackState(postId, mediaId, payload);
  }, [currentPost?.id, resolvedPost?.id, updatePostMediaPlaybackState]);

  useFeedDetailActiveMediaAutoScroll({
    activeMediaKey: panelProps?.activeMediaKey,
    activeItemRef,
    scrollRef,
    visibilityRootRef,
  });

  useFeedDetailAutoScrollToComment({
    selectedCommentId: commentDetails.selectedCommentId,
    currentPostId: currentPost?.id,
    resolvedPostId: resolvedPost?.id,
    scrollRef,
  });



  useEffect(() => {
    if (!effectiveRouteMediaId) {
      setInlineViewerState((previous) =>
        previous.isOpen ? { ...previous, isOpen: false, showComments: false } : previous
      );
      return;
    }

    const viewerSourcePost = currentPost ?? resolvedPost;
    const viewerMediaItems = buildDetailAggregatedViewerMediaItems(viewerSourcePost);
    if (!viewerMediaItems.length) return;

    const matchedIndex = viewerMediaItems.findIndex((item) => item.id === effectiveRouteMediaId);
    if (matchedIndex < 0) return;

    setInlineViewerState((previous) => {
      const hasSameItems =
        previous.mediaItems.length === viewerMediaItems.length &&
        previous.mediaItems.every((mediaItem, index) => mediaItem.id === viewerMediaItems[index]?.id);
      if (
        previous.isOpen &&
        hasSameItems &&
        previous.activeIndex === matchedIndex &&
        previous.item?.id === (viewerSourcePost?.id ?? null)
      ) {
        return previous;
      }

      return {
        isOpen: true,
        mediaItems: viewerMediaItems,
        activeIndex: matchedIndex,
        item: viewerSourcePost ?? null,
        showComments: previous.showComments ?? false,
      };
    });
  }, [buildDetailAggregatedViewerMediaItems, currentPost, effectiveRouteMediaId, resolvedPost]);

  const mediaPlaybackState = getPostPlaybackState(currentPost?.id ?? resolvedPost?.id);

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
      commentOrder: commentDetails.commentOrder,
      selectedCommentId: commentDetails.selectedCommentId,
      discussionIntent,
      discussionAttachments,
      discussionError,
      isAddingDiscussionLink,
      discussionLinkDraft,
      commentReactions: commentDetails.commentReactions,
      replyReactions: commentDetails.replyReactions,
      isComposerInView,
      threadNotice,
      visibilityRootEl,
      visibilityRootMargin,
      isThreadNoticeDocked,
      inlineViewerState,
      mediaPlaybackState,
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
      handleOpenContributionSection,
      handleCommentOrderChange: commentDetails.handleCommentOrderChange,
      handleCommentSelect: commentDetails.handleCommentSelect,
      handleReplyTargetSelect,
      handleDiscussionFilesSelected,
      handleDiscussionLinkToggle,
      handleDiscussionLinkConfirm,
      handleDiscussionMediaRemove,
      handleDiscussionLinkRemove,
      handleInlineCommentSubmit,
      toggleCommentReaction: commentDetails.toggleCommentReaction,
      toggleReplyReaction: commentDetails.toggleReplyReaction,
      handleInlineMediaSelect,
      handleInlineMediaClick,
      handleInlineViewerClose,
      handleInlineViewerNext,
      handleInlineViewerPrevious,
      updateInlineViewerMediaPlaybackState,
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
      preparedComments: commentDetails.preparedComments,
      selectedComment: commentDetails.selectedComment,
      selectedReplies: commentDetails.selectedReplies,
      commentThreadContextValue: commentDetails.commentThreadContextValue,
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
