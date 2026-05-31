import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import useModalState from "../../../../hooks/useModalState";
import { useFeedback } from "@/components/feedback/context/FeedbackContext";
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
} from "../../../../utils/mediaValidation";
import { uploadMediaFile } from "../../../../features/media/repositories";
import { CURRENT_PROFILE_HANDLE } from "@/repositories/profile/currentUser";
import { normalizeProfileHandle } from "../../../../repositories/profile/normalizers";
import { useMediaPlayback } from "@/components/feeds/media/context/MediaPlaybackContext";
import { useFeedInteraction } from "@/components/feeds/behavior/context/FeedInteractionContext";
import useFeedRouteBridge from "../../../../features/feeds/routing/useFeedRouteBridge";
import { useAutomaticPagination, mergeUniquePageItems } from "../../../../features/feeds/pagination";
import {
  fetchFeedCommentRepliesPage,
  fetchFeedParentCommentsPage,
} from "../../../../features/feeds/repositories/feedPaginationApi";
import { useI18n } from "@/i18n/I18nContext";

const CURRENT_USER_INITIALS = "TU";
const CURRENT_USER_AVATAR_URL =
  "https://images.unsplash.com/photo-1521737604893-d14cc237f11d?auto=format&fit=crop&w=200&q=80";

/**
 * Orchestrates feed detail state, comments, composer, media viewer, and routing.
 *
 * This controller keeps the detail panel render component focused on layout by
 * owning local drafts, discussion validation, comment/reply state, inline media
 * viewer state, route-synchronized media selection, and scroll persistence.
 *
 * @param {Object} config - Detail controller config.
 * @param {Object|null} config.resolvedNews - Resolved feed entity shown in detail.
 * @param {Object} config.panelProps - Detail panel behavior props.
 * @param {Function} config.onMediaSelect - Optional external media select handler.
 * @param {Function} config.onCreateComment - Optional async comment creation handler.
 * @param {Function} config.onNewsUpdate - Called when local comments update the entity.
 * @param {Function} config.onEditNews - Optional edit handler for current-user news.
 * @param {React.RefObject<HTMLElement>} config.visibilityRootRef - Root used for observers.
 * @returns {Object} Grouped `state`, `actions`, `derived`, and `refs` for the detail panel.
 */
export function useFeedDetailController({
  resolvedNews,
  panelProps,
  onMediaSelect,
  onCreateComment,
  onNewsUpdate,
  onEditNews,
  visibilityRootRef,
}) {
  const { t } = useI18n();
  const {
    resolvedAllowDiscussion,
    initialConversationMode,
    initialSelectedCommentId,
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
  const [parentCommentsPagination, setParentCommentsPagination] = useState({
    nextCursor: null,
    hasMore: false,
    isLoading: false,
    error: null,
  });
  const [repliesPaginationByCommentId, setRepliesPaginationByCommentId] = useState({});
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

  const { getNewsPlaybackState, updateMediaPlaybackState: updateNewsMediaPlaybackState } =
    useMediaPlayback();
  const { closeFeedMedia } = useFeedInteraction();

  const handleReplyTargetSelectFromThread = useCallback((target) => {
    replyTargetSelectHandlerRef.current?.(target);
  }, []);

  const commentDetails = useFeedDetailComments({
    currentNews,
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

  const scrollKey = `news-detail-scroll:${currentNews?.id ?? "unknown"}`;
  const isDiscussionMode = resolvedAllowDiscussion && conversationMode === "discursion";
  const feedRouteParams = currentNews?.feedRouteParams ?? resolvedNews?.feedRouteParams ?? null;
  const selectedCommentPagination = selectedCommentId
    ? repliesPaginationByCommentId[selectedCommentId] ?? {
        nextCursor: commentDetails.selectedComment?.repliesNextCursor ?? null,
        hasMore: Boolean(commentDetails.selectedComment?.hasMoreReplies),
        isLoading: false,
        error: null,
      }
    : null;

  const { visibilityRootEl, visibilityRootMargin } = useFeedDetailVisibilityRoot({
    newsId: currentNews?.id,
    visibilityRootRef,
    scrollRef,
    containerRef,
  });

  const mediaRouteBridge = useFeedRouteBridge({
    selectedNewsId: currentNews?.id ?? resolvedNews?.id ?? null,
    selectedEntityType: panelProps?.entityType ?? "news",
    scrollContainerRef: scrollRef,
    fallbackDetailPath: null,
    shouldRestoreScroll: (path) => !path.includes("/video/") && !path.includes("/photo/"),
    closeFeedMedia,
  });
  const effectiveRouteMediaId = mediaRouteBridge.routeMediaId ?? null;

  const normalizedCurrentHandle = normalizeProfileHandle(CURRENT_PROFILE_HANDLE);
  const normalizedNewsHandle = normalizeProfileHandle(currentNews?.handle, currentNews?.id);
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
    const nextMode = initialConversationMode === "discursion" ? "discursion" : "comentarios";
    setCurrentNews(resolvedNews ?? null);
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
    setParentCommentsPagination({
      nextCursor: resolvedNews?.parentCommentsNextCursor ?? null,
      hasMore: Boolean(resolvedNews?.hasMoreParentComments),
      isLoading: false,
      error: null,
    });
    setRepliesPaginationByCommentId(
      (resolvedNews?.comments ?? []).reduce((acc, comment) => {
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
    resolvedNews,
    setSelectedCommentId,
  ]);

  const loadNextParentCommentsPage = useCallback(async ({ cursor } = {}) => {
    if (!feedRouteParams || parentCommentsPagination.isLoading || !parentCommentsPagination.hasMore) {
      return;
    }

    setParentCommentsPagination((previous) => ({
      ...previous,
      isLoading: true,
      error: null,
    }));

    try {
      const page = await fetchFeedParentCommentsPage(feedRouteParams, {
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
  }, [
    feedRouteParams,
    parentCommentsPagination.hasMore,
    parentCommentsPagination.isLoading,
    parentCommentsPagination.nextCursor,
  ]);

  const loadNextRepliesPage = useCallback(async ({ cursor } = {}) => {
    const commentId = selectedCommentId;
    const pagination = commentId ? repliesPaginationByCommentId[commentId] : null;
    if (!feedRouteParams || !commentId || pagination?.isLoading || !pagination?.hasMore) {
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
      const page = await fetchFeedCommentRepliesPage(feedRouteParams, commentId, {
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
  }, [feedRouteParams, repliesPaginationByCommentId, selectedCommentId]);

  const parentCommentsPaginationObserver = useAutomaticPagination({
    enabled: Boolean(feedRouteParams && parentCommentsPagination.nextCursor) && conversationMode !== "discursion",
    hasMore: parentCommentsPagination.hasMore,
    isLoading: parentCommentsPagination.isLoading,
    cursor: parentCommentsPagination.nextCursor,
    loadNextPage: loadNextParentCommentsPage,
    root: scrollRef,
  });

  const repliesPaginationObserver = useAutomaticPagination({
    enabled: Boolean(feedRouteParams && selectedCommentId && selectedCommentPagination?.nextCursor),
    hasMore: Boolean(selectedCommentPagination?.hasMore),
    isLoading: Boolean(selectedCommentPagination?.isLoading),
    cursor: selectedCommentPagination?.nextCursor ?? null,
    loadNextPage: loadNextRepliesPage,
    root: scrollRef,
  });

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
    if (typeof onBack === "function") return onBack(currentNews);
    window.location.assign("/home");
  }, [currentNews, onBack, persistScrollPosition]);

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

  const handleInlineCommentSubmit = useCallback(async (event, sourceNews) => {
    event?.preventDefault?.();
    const baseNews = sourceNews ?? currentNews;
    const targetNewsId = baseNews?.id;
    const trimmedValue = (inlineCommentValue ?? "").trim();
    if (!targetNewsId || !trimmedValue) return;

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
        newComment = await onCreateComment(targetNewsId, {
          text: trimmedValue,
          mode: nextMode,
          intent: isDiscussion ? intentPayload : undefined,
          attachments: isDiscussion ? attachmentPayload : undefined,
        });
      }
      if (!newComment) {
        const nowIso = new Date().toISOString();
        newComment = {
          id: `local-comment-${Date.now()}`,
          text: trimmedValue,
          newsedAt: nowIso,
          mode: nextMode,
          intent: isDiscussion ? intentPayload : undefined,
          attachments: isDiscussion ? attachmentPayload : undefined,
          replies: [],
        };
      }
      const updatedNews = {
        ...baseNews,
        comments: [...(baseNews.comments ?? []), newComment],
        stats: baseNews.stats
          ? { ...baseNews.stats, replies: (baseNews.stats.replies ?? 0) + 1 }
          : baseNews.stats,
      };
      setCurrentNews(updatedNews);
      onNewsUpdate?.(updatedNews);
      setInlineCommentValue("");
      setDiscussionAttachments({ media: [], links: [] });
      setDiscussionError(false);
      setDiscussionIntent("aclarar");
    } finally {
      setIsSubmittingInlineComment(false);
    }
  }, [conversationMode, currentNews, discussionAttachments, discussionIntent, inlineCommentValue, onCreateComment, onNewsUpdate, resolvedAllowDiscussion]);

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

    const uploadResults = await Promise.all(
      validFiles.map(async (result) => {
        try {
          const media = await uploadMediaFile(result.file);
          return { ...result, media };
        } catch (error) {
          console.error("No se pudo subir el archivo multimedia", error);
          showFeedback?.({ message: getMediaValidationMessage(result.file, "format") });
          return null;
        }
      })
    );

    const selectedItems = uploadResults.filter(Boolean).map((result, index) => {
      const previewUrl = result.media?.url ?? URL.createObjectURL(result.file);
      const isVideo = result.file.type?.startsWith("video");
      return {
        id: result.media?.id ?? `discussion-media-${Date.now()}-${index}`,
        mediaId: result.media?.id ?? null,
        url: previewUrl,
        previewUrl,
        type: isVideo ? "video" : "image",
        name: result.file.name,
        metadata: result.media ?? null,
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

  const composerPlaceholder = isDiscussionMode
    ? t("feed.discussionContributionPlaceholder", {}, "Escribe una aportación pública")
    : t("feed.publicCommentPlaceholder", {}, "Escribe un comentario público…");
  const composerAriaLabel = isDiscussionMode
    ? t("feed.discussionComposerAria", {}, "Añade una discusión con evidencias")
    : t("feed.publicCommentPlaceholder", {}, "Escribe un comentario público");
  const composerSubmitLabel = isDiscussionMode
    ? t("feed.contributeAction", {}, "Aportar")
    : isSubmittingInlineComment
    ? t("feed.commenting", {}, "Comentando...")
    : t("feed.commentAction", {}, "Comentar");

  const isComposerSubmitDisabled =
    isSubmittingInlineComment || !inlineCommentValue.trim() || (isDiscussionMode && !hasDiscussionEvidence);

  const buildDetailInlineMediaItems = useCallback((entry, entryIndex = 0) => buildInlineMediaItems(entry, entryIndex), []);
  const buildDetailAggregatedViewerMediaItems = useCallback((targetNews) => buildAggregatedViewerMediaItems(targetNews), []);

  const newsPages = useMemo(() => {
    if (Array.isArray(currentNews?.pages)) return currentNews.pages;
    if (Array.isArray(resolvedNews?.pages)) return resolvedNews.pages;
    return [];
  }, [currentNews?.pages, resolvedNews?.pages]);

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
        mediaRouteBridge.handleMediaViewerRouteChange(selectedMediaItem.id);
      }
      return { ...previous, activeIndex: nextIndex };
    });
  }, [mediaRouteBridge]);

  const handleInlineMediaClick = useCallback((targetNews, entryIndex, payload = {}) => {
    if (typeof onMediaSelect === "function") return onMediaSelect(payload);
    const viewerSourceNews = currentNews ?? resolvedNews ?? targetNews;
    const viewerMediaItems = buildDetailAggregatedViewerMediaItems(viewerSourceNews);
    if (!viewerMediaItems.length) return;
    const entryMediaItems = buildDetailInlineMediaItems(targetNews, entryIndex);
    const nextIndex = resolveViewerMediaIndex({ viewerMediaItems, payload, entryMediaItems });
    const selectedMediaItem = viewerMediaItems[nextIndex] ?? null;
    if (selectedMediaItem?.id) {
      mediaRouteBridge.handleMediaViewerRouteChange(selectedMediaItem.id);
    }
    setInlineViewerState(() => ({
      isOpen: true,
      mediaItems: viewerMediaItems,
      activeIndex: nextIndex,
      item: viewerSourceNews ?? null,
      showComments: false,
    }));
  }, [buildDetailAggregatedViewerMediaItems, buildDetailInlineMediaItems, currentNews, mediaRouteBridge, onMediaSelect, resolvedNews]);

  const handleInlineViewerClose = useCallback(() => {
    mediaRouteBridge.handleMediaViewerRouteClose();
    setInlineViewerState((previous) => ({ ...previous, isOpen: false, showComments: false }));
  }, [mediaRouteBridge]);

  const handleInlineViewerNext = useCallback(() => {
    setInlineViewerState((previous) => {
      if (!previous.mediaItems.length) return previous;
      const nextIndex = (previous.activeIndex + 1) % previous.mediaItems.length;
      const selectedMediaItem = previous.mediaItems[nextIndex];
      if (selectedMediaItem?.id) {
        mediaRouteBridge.handleMediaViewerRouteChange(selectedMediaItem.id);
      }
      return { ...previous, activeIndex: nextIndex };
    });
  }, [mediaRouteBridge]);

  const handleInlineViewerPrevious = useCallback(() => {
    setInlineViewerState((previous) => {
      if (!previous.mediaItems.length) return previous;
      const nextIndex = (previous.activeIndex - 1 + previous.mediaItems.length) % previous.mediaItems.length;
      const selectedMediaItem = previous.mediaItems[nextIndex];
      if (selectedMediaItem?.id) {
        mediaRouteBridge.handleMediaViewerRouteChange(selectedMediaItem.id);
      }
      return { ...previous, activeIndex: nextIndex };
    });
  }, [mediaRouteBridge]);

  const updateInlineViewerMediaPlaybackState = useCallback((mediaId, payload = {}) => {
    const newsId = currentNews?.id ?? resolvedNews?.id;
    if (!mediaId || !newsId) return;
    updateNewsMediaPlaybackState(newsId, mediaId, payload);
  }, [currentNews?.id, resolvedNews?.id, updateNewsMediaPlaybackState]);

  useFeedDetailActiveMediaAutoScroll({
    activeMediaKey: panelProps?.activeMediaKey,
    activeItemRef,
    scrollRef,
    visibilityRootRef,
  });

  useFeedDetailAutoScrollToComment({
    selectedCommentId: commentDetails.selectedCommentId,
    currentNewsId: currentNews?.id,
    resolvedNewsId: resolvedNews?.id,
    scrollRef,
  });



  useEffect(() => {
    if (disableInlineMediaViewer || !effectiveRouteMediaId) {
      setInlineViewerState((previous) =>
        previous.isOpen ? { ...previous, isOpen: false, showComments: false } : previous
      );
      return;
    }

    const viewerSourceNews = currentNews ?? resolvedNews;
    const viewerMediaItems = buildDetailAggregatedViewerMediaItems(viewerSourceNews);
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
        previous.item?.id === (viewerSourceNews?.id ?? null)
      ) {
        return previous;
      }

      return {
        isOpen: true,
        mediaItems: viewerMediaItems,
        activeIndex: matchedIndex,
        item: viewerSourceNews ?? null,
        showComments: previous.showComments ?? false,
      };
    });
  }, [buildDetailAggregatedViewerMediaItems, currentNews, disableInlineMediaViewer, effectiveRouteMediaId, resolvedNews]);

  const mediaPlaybackState = getNewsPlaybackState(currentNews?.id ?? resolvedNews?.id);
  const localizedDiscussionIntentOptions = useMemo(
    () =>
      DISCUSSION_INTENT_OPTIONS.map((option) => ({
        ...option,
        label: t(option.labelKey, {}, option.fallbackLabel ?? option.id),
      })),
    [t]
  );

  const discussionShortcutProps = shouldShowEditShortcut
    ? { showEditShortcut: true, onEditNews }
    : resolvedAllowDiscussion
      ? { showDiscussionShortcut: true, onOpenContribution: handleOpenReplyModal }
      : {};

  return {
    state: {
      currentNews,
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
      discussionIntentOptions: localizedDiscussionIntentOptions,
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
      parentCommentsPagination,
      repliesPaginationByCommentId,
      newsPages,
      discussionShortcutProps,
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

export default useFeedDetailController;
