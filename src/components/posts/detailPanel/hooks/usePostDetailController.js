import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import useModalState from "@/hooks/useModalState";
import { useFeedback } from "@/components/feedback/contexts/FeedbackContext";
import { useThreadNoticeVisuals } from "./useThreadNoticeVisuals";
import { usePostDetailComments } from "./usePostDetailComments";
import { usePostDetailVisibilityRoot } from "./usePostDetailVisibilityRoot";
import { usePostDetailAutoScrollToComment } from "./usePostDetailAutoScrollToComment";
import { usePostDetailDeepLinkTarget } from "./usePostDetailDeepLinkTarget";
import { usePostDetailActiveMediaAutoScroll } from "./usePostDetailActiveMediaAutoScroll";
import { normalizeReplyDraft, buildReplyTargetKey } from "../utils/replyUtils";
import { usePostDetailMediaViewer } from "./usePostDetailMediaViewer";
import { usePostDetailComposer } from "./usePostDetailComposer";
import { usePostDetailCommentPagination } from "./usePostDetailCommentPagination";
import { getCurrentUser } from "@/features/user/repositories/currentUser";
import { normalizeUserHandle } from "@/features/user/repositories/normalizers";

/**
 * Owns post detail state, comments, composer, media viewer, and routing.
 *
 * This controller keeps the detail panel render component focused on layout by
 * owning local drafts, contribution validation, comment/reply state, inline media
 * viewer state, route-synchronized media selection, and scroll persistence.
 *
 * @param {Object} config - Detail controller config.
 * @param {Object|null} config.resolvedNews - Resolved post entity shown in detail.
 * @param {Object} config.panelProps - Detail panel behavior props.
 * @param {Function} config.onMediaSelect - Optional external media select handler.
 * @param {Function} config.onCreateComment - Optional async comment creation handler.
 * @param {Function} config.onNewsUpdate - Called when local comments update the entity.
 * @param {Function} config.onEditNews - Optional edit handler for current-user news.
 * @param {React.RefObject<HTMLElement>} config.visibilityRootRef - Root used for observers.
 * @returns {Object} Grouped `state`, `actions`, `derived`, and `refs` for the detail panel.
 */
export function usePostDetailController({
  resolvedNews,
  panelProps,
  onMediaSelect,
  onCreateComment,
  onNewsUpdate,
  onEditNews,
  visibilityRootRef,
}) {
  const {
    resolvedAllowContribution,
    initialConversationMode,
    initialSelectedCommentId,
    initialSelectedReplyId,
    autoFocusComposer,
    isCompact,
    onBack,
    disableInlineMediaViewer = false,
  } = panelProps;

  const containerRef = useRef(null);
  const inlineComposerRef = useRef(null);
  const commentComposerRef = useRef(null);
  const scrollRef = useRef(null);
  const activeItemRef = useRef(null);
  const replyTargetSelectHandlerRef = useRef(null);
  const restoredScrollKeysRef = useRef(new Set());

  const [currentNews, setCurrentNews] = useState(resolvedNews ?? null);
  const [replyDrafts, setReplyDrafts] = useState({});
  const [localReplies, setLocalReplies] = useState({});
  const [isComposerInView, setIsComposerInView] = useState(true);
  const [threadNotice, setThreadNotice] = useState(null);
  const [isThreadNoticeDocked, setIsThreadNoticeDocked] = useState(false);

  const handleReplyTargetSelectFromThread = useCallback((target) => {
    replyTargetSelectHandlerRef.current?.(target);
  }, []);

  const { showFeedback } = useFeedback();

  const {
    inlineCommentValue,
    isSubmittingInlineComment,
    conversationMode,
    contributionIntent,
    contributionAttachments,
    contributionError,
    isAddingContributionLink,
    contributionLinkDraft,
    setInlineCommentValue,
    setContributionIntent,
    setContributionLinkDraft,
    isContributionMode,
    hasContributionEvidence,
    composerPlaceholder,
    composerAriaLabel,
    composerSubmitLabel,
    isComposerSubmitDisabled,
    localizedContributionIntentOptions,
    handleConversationModeToggle,
    handleOpenContributionSection,
    handleContributionLinkToggle,
    handleContributionLinkConfirm,
    handleContributionMediaRemove,
    handleContributionLinkRemove,
    handleInlineCommentSubmit,
    handleContributionFilesSelected,
    resetForNews: resetComposerForNews,
  } = usePostDetailComposer({
    currentNews,
    setCurrentNews,
    resolvedAllowContribution,
    initialConversationMode,
    onCreateComment,
    onNewsUpdate,
    showFeedback,
    scrollContainerRef: scrollRef,
  });

  const commentDetails = usePostDetailComments({
    currentNews,
    localReplies,
    resolvedAllowContribution,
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

  const scrollKey = `news-detail-scroll:${currentNews?.id ?? "unknown"}`;

  const {
    parentCommentsPagination,
    repliesPaginationByCommentId,
    parentCommentsPaginationObserver,
    repliesPaginationObserver,
    loadNextParentCommentsPage,
    loadNextRepliesPage,
    loadCommentThread,
    selectedCommentPagination: selectedRepliesPagination,
    resetForNews: resetCommentPagination,
  } = usePostDetailCommentPagination({
    currentNews,
    setCurrentNews,
    resolvedNews,
    selectedCommentId,
    selectedComment: commentDetails.selectedComment,
    conversationMode,
    scrollContainerRef: scrollRef,
  });

  const { visibilityRootEl, visibilityRootMargin } = usePostDetailVisibilityRoot({
    newsId: currentNews?.id,
    visibilityRootRef,
    scrollRef,
    containerRef,
  });

  const {
    inlineViewerState,
    setInlineViewerState,
    mediaPlaybackState,
    buildDetailInlineMediaItems,
    handleInlineMediaSelect,
    handleInlineMediaClick,
    handleInlineViewerClose,
    handleInlineViewerNext,
    handleInlineViewerPrevious,
    updateInlineViewerMediaPlaybackState,
  } = usePostDetailMediaViewer({
    currentNews,
    resolvedNews,
    entityType: panelProps?.entityType ?? "news",
    disableInlineMediaViewer,
    onMediaSelect,
    scrollContainerRef: scrollRef,
  });

  const normalizedCurrentHandle = normalizeUserHandle(getCurrentUser()?.handle);
  const normalizedNewsHandle = normalizeUserHandle(currentNews?.handle, currentNews?.id);
  const isCurrentUserNews = normalizedNewsHandle && normalizedNewsHandle === normalizedCurrentHandle;
  const shouldShowEditShortcut = isCurrentUserNews && typeof onEditNews === "function";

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
  }, [currentNews?.id, visibilityRootRef]);

    useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;

    // Restore the position once per route/post. Later scroll events only persist
    // it, preventing jumps as replies mount or comments are paginated.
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
      node.style.setProperty("--news-detail-header-left", `${rect.left}px`);
      node.style.setProperty("--news-detail-header-width", `${rect.width}px`);
    };

    let rafId = null;
    const scheduleUpdateHeaderBounds = () => {
      if (rafId != null) {
        cancelAnimationFrame(rafId);
      }
      rafId = requestAnimationFrame(() => {
        updateHeaderBounds();
      });
    };

    const resizeObserver =
      typeof ResizeObserver !== "undefined"
        ? new ResizeObserver(() => {
            scheduleUpdateHeaderBounds();
          })
        : null;

    resizeObserver?.observe(node);
    if (node.parentElement) {
      resizeObserver?.observe(node.parentElement);
    }

    updateHeaderBounds();
    scheduleUpdateHeaderBounds();

    window.addEventListener("resize", scheduleUpdateHeaderBounds);

    return () => {
      window.removeEventListener("resize", scheduleUpdateHeaderBounds);
      resizeObserver?.disconnect();
      if (rafId != null) {
        cancelAnimationFrame(rafId);
      }
    };
  }, [isCompact]);

  useEffect(() => {
    setCurrentNews(resolvedNews ?? null);
    const nextComposerMode = resetComposerForNews();
    handleCommentOrderChange("recientes");
    setSelectedCommentId(initialSelectedCommentId ?? null);
    setReplyDrafts({});
    setLocalReplies({});
    // Changing posts also resets pagination and local notices. Preserving them
    // would expose comments or banners belonging to the previous post.
    resetCommentPagination(resolvedNews);
    setThreadNotice(null);
    if (autoFocusComposer && nextComposerMode === "contribution") {
      requestAnimationFrame(() => focusInlineComposer());
    }
  }, [
    autoFocusComposer,
    focusInlineComposer,
    handleCommentOrderChange,
    initialSelectedCommentId,
    resetComposerForNews,
    resetCommentPagination,
    resolvedNews,
    setSelectedCommentId,
  ]);

  useEffect(() => {
    if (!selectedCommentId) return setThreadNotice(null);
    if (threadNotice?.commentId && threadNotice.commentId !== selectedCommentId) {
      setThreadNotice(null);
    }
  }, [selectedCommentId, threadNotice?.commentId]);

  useEffect(() => {
    if (conversationMode === "contribution") setSelectedCommentId(null);
  }, [conversationMode, setSelectedCommentId]);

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
    if (typeof onBack === "function") return onBack(currentNews);
    window.location.assign("/home");
  }, [currentNews, onBack, persistScrollPosition]);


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

  const newsPages = useMemo(() => {
    if (Array.isArray(currentNews?.pages)) return currentNews.pages;
    if (Array.isArray(resolvedNews?.pages)) return resolvedNews.pages;
    return [];
  }, [currentNews?.pages, resolvedNews?.pages]);


  usePostDetailActiveMediaAutoScroll({
    activeMediaKey: panelProps?.activeMediaKey,
    activeItemRef,
    scrollRef,
    visibilityRootRef,
  });

  usePostDetailAutoScrollToComment({
    selectedCommentId: commentDetails.selectedCommentId,
    currentNewsId: currentNews?.id,
    resolvedNewsId: resolvedNews?.id,
    scrollRef,
  });

  usePostDetailDeepLinkTarget({
    targetCommentId: initialSelectedCommentId,
    targetReplyId: initialSelectedReplyId,
    newsId: currentNews?.id ?? null,
    comments: currentNews?.comments,
    repliesPaginationByCommentId,
    selectedCommentId,
    loadCommentThread,
    loadNextRepliesPage,
    scrollRef,
  });

  const contributionShortcutProps = shouldShowEditShortcut
    ? { showEditShortcut: true, onEditNews }
    : resolvedAllowContribution
      ? { showContributionShortcut: true, onOpenContribution: handleOpenReplyModal }
      : {};

  return {
    state: {
      currentNews,
      inlineCommentValue,
      isSubmittingInlineComment,
      conversationMode,
      commentOrder: commentDetails.commentOrder,
      selectedCommentId: commentDetails.selectedCommentId,
      contributionIntent,
      contributionAttachments,
      contributionError,
      isAddingContributionLink,
      contributionLinkDraft,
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
      setContributionIntent,
      setContributionLinkDraft,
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
      handleContributionFilesSelected,
      handleContributionLinkToggle,
      handleContributionLinkConfirm,
      handleContributionMediaRemove,
      handleContributionLinkRemove,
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
      contributionIntentOptions: localizedContributionIntentOptions,
      isContributionMode,
      hasContributionEvidence,
      composerPlaceholder,
      composerAriaLabel,
      composerSubmitLabel,
      isComposerSubmitDisabled,
      preparedComments: commentDetails.preparedComments,
      selectedComment: commentDetails.selectedComment,
      selectedReplies: commentDetails.selectedReplies,
      commentThreadContextValue: {
        ...commentDetails.commentThreadContextValue,
        parentCommentsLoadMore: {
          hasMore: parentCommentsPagination.hasMore,
          isLoading: parentCommentsPagination.isLoading,
          error: parentCommentsPagination.error,
          onLoadMore: () => loadNextParentCommentsPage().catch(() => {}),
        },
        repliesLoadMore: {
          hasMore: Boolean(selectedRepliesPagination?.hasMore),
          isLoading: Boolean(selectedRepliesPagination?.isLoading),
          error: selectedRepliesPagination?.error ?? null,
          onLoadMore: () => loadNextRepliesPage().catch(() => {}),
        },
      },
      parentCommentsPagination,
      repliesPaginationByCommentId,
      newsPages,
      contributionShortcutProps,
      buildDetailInlineMediaItems,
    },
    refs: {
      containerRef,
      inlineComposerRef,
      commentComposerRef,
      scrollRef,
      threadNoticeBarRef,
      parentCommentsPaginationSentinelRef: parentCommentsPaginationObserver.sentinelRef,
      repliesPaginationSentinelRef: repliesPaginationObserver.sentinelRef,
      focusInlineComposer,
      handleThreadNoticeVisuals,
    },
  };
}

export default usePostDetailController;
