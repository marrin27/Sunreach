import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import styles from "./FeedDetailPanel.module.css";
import { formatRelativeTime } from "../../../shared/utils/date";
import FeedItemCommentActionButton from "../comments/parts/FeedItemCommentActionButton";
import useModalState from "../../../shared/hooks/useModalState";
import { useFeedback } from "../../../shared/contexts/FeedbackContext";
import FeedDetailHeader from "./parts/FeedDetailHeader";
import FeedDetailMeta from "./parts/FeedDetailMeta";
import FeedDetailBody from "./parts/FeedDetailBody";
import FeedDetailFooter from "./parts/FeedDetailFooter";
import FeedDetailConversationHeader from "./parts/FeedDetailConversationHeader";
import FeedDetailMiniPostSection from "./parts/FeedDetailMiniPostSection";
import FeedDetailCommentComposer from "./parts/FeedDetailCommentComposer";
import FeedDetailDiscussionToolbar from "./parts/FeedDetailDiscussionToolbar";
import FeedDetailPrimaryPostBlock from "./parts/FeedDetailPrimaryPostBlock";
import FeedDetailPagesList from "./parts/FeedDetailPagesList";
import { useThreadNoticeVisuals } from "./hooks/useThreadNoticeVisuals";
import { DISCUSSION_INTENT_OPTIONS } from "./utils/feedDetailConstants";
import { normalizeReplyDraft, buildReplyTargetKey } from "./utils/replyUtils";
import { FeedMediaViewer } from "../media/FeedMediaViewer";
import { PostProfileProvider, usePostProfileAction } from "../../../shared/contexts/PostProfileContext";
import { PostThreadProvider } from "../../../shared/contexts/PostThreadContext";
import {
  getMediaValidationMessage,
  validateMediaFile,
} from "../../../shared/utils/mediaValidation";
import { CURRENT_PROFILE_HANDLE, normalizeProfileHandle } from "../../../shared/data/profiles";
import postConfig from "../post/post.config";
const CURRENT_USER_INITIALS = "TU";
const CURRENT_USER_AVATAR_URL =
  "https://images.unsplash.com/photo-1521737604893-d14cc237f11d?auto=format&fit=crop&w=200&q=80";

/**
 * Panel reutilizable que muestra una publicación con su conversación expandida.
 * Replica el diseño existente en Inicio e introduce callbacks parametrizables
 * para que distintas vistas controlen la navegación y acciones del encabezado.
 */
export function FeedDetailPanel({
  className = "",
  title = "Noticia",
  backButtonAriaLabel = "Volver a la vista anterior",
  onBack,
  item,
  config,
  onCreateComment,
  onPostUpdate,
  onEditPost,
  onOpenProfile,
  contentComponentProps = {},
  visibilityRootRef,
  variant = "default",
  initialConversationMode = "comentarios",
  initialSelectedCommentId = null,
  autoFocusComposer = false,
  onMediaSelect,
  activeMediaState = null,
  renderAfterPost = null,
  commentComposerExtras = null,
  replyModalProps = null,

  // ✅ NUEVO
  hideHeader = false,
  useMiniPostHeader = false,
  allowDiscussion = true,
  showReputation = true,
  hideConversation = false,
  showPageLabel = true,
}) {

  const resolvedConfig = config ?? postConfig;
  const resolvedPost = resolvedConfig.mapItemToPost?.(item) ?? item;

  const panelProps = resolvedConfig.getPanelProps?.({ item: resolvedPost, post: resolvedPost }) ?? {};
  const resolvedTitle = panelProps.title ?? title;
  const resolvedBackButtonAriaLabel =
    panelProps.backButtonAriaLabel ?? backButtonAriaLabel;
  const resolvedAllowDiscussion = panelProps.allowDiscussion ?? allowDiscussion;
  const resolvedShowReputation = panelProps.showReputation ?? showReputation;
  const resolvedHideConversation = panelProps.hideConversation ?? hideConversation;
  const resolvedShowPageLabel = panelProps.showPageLabel ?? showPageLabel;
  const resolvedCommentComposerExtras =
    panelProps.commentComposerExtras ?? commentComposerExtras;
  const resolvedReplyModalProps = panelProps.replyModalProps ?? replyModalProps;
  const resolvedRenderAfterPost = panelProps.renderAfterPost ?? renderAfterPost;
  const resolvedContentComponentProps = {
    ...contentComponentProps,
    ...(panelProps.contentComponentProps ?? {}),
  };

  const isCompact = variant === "compact";

  const containerRef = useRef(null);
  const inlineComposerRef = useRef(null);
  const commentComposerRef = useRef(null);
  const [currentPost, setCurrentPost] = useState(resolvedPost ?? null);
  const [inlineCommentValue, setInlineCommentValue] = useState("");
  const [isSubmittingInlineComment, setIsSubmittingInlineComment] = useState(false);
  const [conversationMode, setConversationMode] = useState(initialConversationMode);
  const [commentOrder, setCommentOrder] = useState("recientes");
  const [selectedCommentId, setSelectedCommentId] = useState(
    initialSelectedCommentId ?? null
  );
  // Estado específico de discusiones
  const [discussionIntent, setDiscussionIntent] = useState("aclarar");
  const [discussionAttachments, setDiscussionAttachments] = useState({ media: [], links: [] });
  const [discussionError, setDiscussionError] = useState(false);
  const [isAddingDiscussionLink, setIsAddingDiscussionLink] = useState(false);
  const [discussionLinkDraft, setDiscussionLinkDraft] = useState("");
  const {
    isOpen: isReplyModalOpen,
    openModal: openReplyModal,
    closeModal: closeReplyModal,
  } = useModalState();
  const [replyDrafts, setReplyDrafts] = useState({});
  const [localReplies, setLocalReplies] = useState({});
  const [commentReactions, setCommentReactions] = useState({});
  const [replyReactions, setReplyReactions] = useState({});
  const [isComposerInView, setIsComposerInView] = useState(true);
  const [threadNotice, setThreadNotice] = useState(null);
  const scrollRef = useRef(null);
  const activeItemRef = useRef(null);
  const activeItemKeyRef = useRef(null);
  const lastAutoScrollCommentRef = useRef({ postId: null, commentId: null });
  const [visibilityRootEl, setVisibilityRootEl] = useState(null);
  const [visibilityRootMargin, setVisibilityRootMargin] = useState("0px 0px 0px 0px");
  const scrollKey = `post-detail-scroll:${currentPost?.id ?? "unknown"}`;
  const [isThreadNoticeDocked, setIsThreadNoticeDocked] = useState(false);
  const [inlineViewerState, setInlineViewerState] = useState({
    isOpen: false,
    mediaItems: [],
    activeIndex: 0,
    mediaPlaybackState: {},
    item: null,
    showComments: false,
  });
  const { threadNoticeBarRef, handleThreadNoticeVisuals, resetThreadNoticeVisuals } =
    useThreadNoticeVisuals({
      threadNotice,
      isThreadNoticeDocked,
      onDockedChange: setIsThreadNoticeDocked,
    });
  const { showFeedback } = useFeedback();
  const contextOpenProfile = usePostProfileAction();
  const resolvedOpenProfile = onOpenProfile ?? contextOpenProfile;
  const setActiveItemRef = useCallback((node) => {
    if (node) {
      activeItemRef.current = node;
    }
  }, []);

    const handleOpenReplyModal = () => {
    openReplyModal();
  };

  const handleCloseReplyModal = () => {
    closeReplyModal();
  };

  const handleReplySubmit = () => {
    closeReplyModal();
  };


  const normalizedCurrentHandle = normalizeProfileHandle(CURRENT_PROFILE_HANDLE);
  const normalizedPostHandle = normalizeProfileHandle(currentPost?.handle, currentPost?.id);
  const isCurrentUserPost =
    normalizedPostHandle && normalizedPostHandle === normalizedCurrentHandle;
  const shouldShowEditShortcut =
    isCurrentUserPost && typeof onEditPost === "function";
  const discussionShortcutProps = shouldShowEditShortcut
    ? {
        showEditShortcut: true,
        onEditPost,
      }
    : resolvedAllowDiscussion
      ? {
          showDiscussionShortcut: true,
          onOpenDiscussion: handleOpenReplyModal,
        }
      : {};
  const mergedContentComponentProps = {
    variant: resolvedContentComponentProps?.variant ?? (isCompact ? "compact" : "default"),
    ...resolvedContentComponentProps,
    contentActionsProps: {
      ...resolvedContentComponentProps?.contentActionsProps,
      ...discussionShortcutProps,
    },
    showActions: resolvedContentComponentProps?.showActions ?? true,
    showReputation: resolvedContentComponentProps?.showReputation ?? resolvedShowReputation,
    allowDiscussion: resolvedContentComponentProps?.allowDiscussion ?? resolvedAllowDiscussion,
  };
  
 const handleThreadNoticeDismiss = useCallback(() => {
  setSelectedCommentId(null);
  setThreadNotice(null);
  setIsThreadNoticeDocked(false);
  resetThreadNoticeVisuals();
}, [resetThreadNoticeVisuals]);

  const persistScrollPosition = useCallback(() => {
    const el = scrollRef.current;
    if (!el) return;
    sessionStorage.setItem(scrollKey, String(el.scrollTop ?? 0));
  }, [scrollKey]);

 useLayoutEffect(() => {
  const rootEl = visibilityRootRef?.current ?? scrollRef.current;
  setVisibilityRootEl(rootEl);

  if (!rootEl || !containerRef.current) return;

  const computed = getComputedStyle(containerRef.current);

  const headerHeight =
    parseFloat(computed.getPropertyValue("--post-detail-header-height")) || 64;

  const layoutOffset =
    parseFloat(computed.getPropertyValue("--layout-offset")) || 0;

  // 👇 esto es el “techo real” que tapa contenido
  const occludedTop = headerHeight + layoutOffset + 4;

  setVisibilityRootMargin(`${-occludedTop}px 0px 0px 0px`);
}, [currentPost?.id, visibilityRootRef]);

  useEffect(() => {
    const targetEl = commentComposerRef.current;
    if (!targetEl) return undefined;

    const observer = new IntersectionObserver(
      ([entry]) => {
        setIsComposerInView(entry.isIntersecting);
      },
      {
        root: visibilityRootRef?.current ?? null,
        threshold: 0,
      }
    );

    observer.observe(targetEl);

    return () => {
      observer.disconnect();
    };
  }, [currentPost?.id, visibilityRootRef]);

  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;

    const saved = sessionStorage.getItem(scrollKey);
    if (saved !== null) {
      const y = Number(saved);
      if (!Number.isNaN(y)) {
        el.scrollTop = y;
      }
    }

    return () => {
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
      console.debug("[threadNotice:layout]", {
        stage: "updateHeaderBounds",
        containerRect: {
          top: rect.top,
          bottom: rect.bottom,
          left: rect.left,
          right: rect.right,
          width: rect.width,
          height: rect.height,
        },
      });
    };

    updateHeaderBounds();
    window.addEventListener("resize", updateHeaderBounds);
    return () => {
      window.removeEventListener("resize", updateHeaderBounds);
    };
  }, [isCompact]);


  useEffect(() => {
    const nextMode = initialConversationMode === "discursion" ? "discursion" : "comentarios";

    setCurrentPost(resolvedPost ?? null);
    setInlineCommentValue("");
    setConversationMode(nextMode);
    setIsSubmittingInlineComment(false);
    setCommentOrder("recientes");
    setSelectedCommentId(initialSelectedCommentId ?? null);

    // reset discusión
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
      requestAnimationFrame(() => {
        focusInlineComposer();
      });
    }
  }, [autoFocusComposer, initialConversationMode, initialSelectedCommentId, resolvedPost]);

  useEffect(() => {
    if (!selectedCommentId) {
      setThreadNotice(null);
      return;
    }

    if (threadNotice?.commentId && threadNotice.commentId !== selectedCommentId) {
      setThreadNotice(null);
    }
  }, [selectedCommentId, threadNotice?.commentId]);

  useEffect(() => {
    const rootEl = visibilityRootEl;
    const noticeEl =
      rootEl?.querySelector?.("[data-feed-detail-thread-notice]") ??
      document.querySelector?.("[data-feed-detail-thread-notice]") ??
      null;
    const headerEl = containerRef.current?.querySelector?.("[data-feed-detail-header]") ?? null;
    const mainEl = containerRef.current?.closest?.(".threeColumnMain") ?? null;
    const noticeRect = noticeEl?.getBoundingClientRect?.() ?? null;
    const headerRect = headerEl?.getBoundingClientRect?.() ?? null;
    const mainRect = mainEl?.getBoundingClientRect?.() ?? null;
    const rootRect =
      rootEl && rootEl !== window && rootEl?.getBoundingClientRect
        ? rootEl.getBoundingClientRect()
        : { top: 0, bottom: window.innerHeight };
    const noticeStyles = noticeEl ? getComputedStyle(noticeEl) : null;
    const noticeParent = noticeEl?.parentElement ?? null;
    const parentStyles = noticeParent ? getComputedStyle(noticeParent) : null;
    const headerStyles = headerEl ? getComputedStyle(headerEl) : null;
    const mainStyles = mainEl ? getComputedStyle(mainEl) : null;
    const containerStyles = containerRef.current ? getComputedStyle(containerRef.current) : null;
    const overflowChain = [];
    let ancestor = noticeEl?.parentElement ?? null;
    let scrollAncestor = noticeEl?.parentElement ?? null;
    let scrollRoot = null;

    while (scrollAncestor && scrollAncestor !== document.body) {
      const scrollStyles = getComputedStyle(scrollAncestor);
      if (
        /(auto|scroll|hidden)/.test(scrollStyles.overflowY) ||
        /(auto|scroll|hidden)/.test(scrollStyles.overflowX)
      ) {
        scrollRoot = scrollAncestor;
        break;
      }
      scrollAncestor = scrollAncestor.parentElement;
    }

    while (ancestor && ancestor !== document.body) {
      const ancestorStyles = getComputedStyle(ancestor);
      overflowChain.push({
        el: ancestor.className || ancestor.id || ancestor.tagName,
        overflowY: ancestorStyles.overflowY,
        overflowX: ancestorStyles.overflowX,
        position: ancestorStyles.position,
      });
      ancestor = ancestor.parentElement;
      if (overflowChain.length > 8) break;
    }

    console.debug("[threadNotice:panel]", {
      status: threadNotice ? "active" : "cleared",
      threadNotice,
      rootEl: rootEl?.className || rootEl?.id || null,
      mainEl: mainEl?.className || mainEl?.id || null,
      headerEl: headerEl?.className || headerEl?.id || null,
      scrollRoot: scrollRoot?.className || scrollRoot?.id || null,
      portalRootEl: null,
      noticeInDom: Boolean(noticeEl),
      rootRect,
      headerRect: headerRect
        ? {
            top: headerRect.top,
            bottom: headerRect.bottom,
            left: headerRect.left,
            right: headerRect.right,
            width: headerRect.width,
            height: headerRect.height,
          }
        : null,
      mainRect: mainRect
        ? {
            top: mainRect.top,
            bottom: mainRect.bottom,
            left: mainRect.left,
            right: mainRect.right,
            width: mainRect.width,
            height: mainRect.height,
          }
        : null,
      noticeRect: noticeRect
        ? {
            top: noticeRect.top,
            bottom: noticeRect.bottom,
            height: noticeRect.height,
            left: noticeRect.left,
            right: noticeRect.right,
            width: noticeRect.width,
          }
        : null,
      noticeStyles: noticeStyles
        ? {
            position: noticeStyles.position,
            top: noticeStyles.top,
            left: noticeStyles.left,
            width: noticeStyles.width,
            zIndex: noticeStyles.zIndex,
            opacity: noticeStyles.opacity,
            display: noticeStyles.display,
            visibility: noticeStyles.visibility,
          }
        : null,
      parentStyles: parentStyles
        ? {
            el: noticeParent?.className || noticeParent?.id || null,
            position: parentStyles.position,
            overflowY: parentStyles.overflowY,
            overflowX: parentStyles.overflowX,
          }
        : null,
      headerStyles: headerStyles
        ? {
            position: headerStyles.position,
            top: headerStyles.top,
            left: headerStyles.left,
            width: headerStyles.width,
            zIndex: headerStyles.zIndex,
          }
        : null,
      mainStyles: mainStyles
        ? {
            position: mainStyles.position,
            overflowY: mainStyles.overflowY,
            overflowX: mainStyles.overflowX,
          }
        : null,
      containerStyles: containerStyles
        ? {
            position: containerStyles.position,
            overflowY: containerStyles.overflowY,
            overflowX: containerStyles.overflowX,
            paddingTop: containerStyles.paddingTop,
            width: containerStyles.width,
          }
        : null,
      cssVars: containerStyles
        ? {
            headerLeft: containerStyles.getPropertyValue("--post-detail-header-left").trim(),
            headerWidth: containerStyles.getPropertyValue("--post-detail-header-width").trim(),
            headerHeight: containerStyles.getPropertyValue("--post-detail-header-height").trim(),
            noticeHeight: containerStyles.getPropertyValue("--post-detail-notice-height").trim(),
            layoutOffset: containerStyles.getPropertyValue("--layout-offset").trim(),
          }
        : null,
      scrollRootRect: scrollRoot?.getBoundingClientRect
        ? (() => {
            const rect = scrollRoot.getBoundingClientRect();
            return {
              top: rect.top,
              bottom: rect.bottom,
              left: rect.left,
              right: rect.right,
              width: rect.width,
              height: rect.height,
            };
          })()
        : null,
      portalRootStyles: null,
      overflowChain,
      isNoticeInViewport: noticeRect
        ? noticeRect.bottom > rootRect.top && noticeRect.top < rootRect.bottom
        : false,
    });
  }, [threadNotice, visibilityRootEl]);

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

      const combinedReplies = [
        ...(comment.replies ?? []),
        ...(localReplies[comment.id] ?? []),
      ];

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
    if (conversationMode === "discursion") {
      setSelectedCommentId(null);
    }
  }, [conversationMode]);

  const toggleCommentReaction = (commentId, target) => {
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
  };

  const toggleReplyReaction = (commentId, replyId, target) => {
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
  };

  const mapCommentMediaItems = (comment) => {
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
  };

  const updateReplyDraftForTarget = (commentId, value, target) => {
    const normalizedValue = normalizeReplyDraft(value, target);
    const targetKey = buildReplyTargetKey(target);

    setReplyDrafts((prev) => {
      const current = prev[commentId] ?? { value: "", targetKey: null };

      if (current.value === normalizedValue && current.targetKey === targetKey) {
        return prev;
      }

      return {
        ...prev,
        [commentId]: {
          value: normalizedValue,
          targetKey,
        },
      };
    });
  };

  const handleReplyTargetSelect = (target) => {

    if (target?.commentId) {
      const currentValue = replyDrafts[target.commentId]?.value ?? "";
      updateReplyDraftForTarget(target.commentId, currentValue, target);
    }
  };

  const handleCommentSelect = (commentId) => {
    if (!commentId || commentId === selectedCommentId) {
      setSelectedCommentId(null);
      return;
    }

    if (conversationMode === "discursion") {
      return;
    }
    setSelectedCommentId(commentId);
  };

  const handleBackClick = () => {
    persistScrollPosition();
    // 1) Intenta volver “bien” (lo controla el padre)
    if (typeof onBack === "function") {
      onBack(currentPost);
      return;
    }

    // 2) Fallback: vuelve con el historial del navegador
    if (window.history.length > 1) {
      window.history.back();
      return;
    }

    // 3) Último fallback: ir al inicio del sitio (evita quedarse muerto)
    window.location.assign("/");
  };


  const handleConversationModeToggle = () => {
    if (!resolvedAllowDiscussion) {
      return;
    }
    setConversationMode((previous) =>
      previous === "discursion" ? "comentarios" : "discursion"
    );
    setDiscussionError(false);
  };

  useEffect(() => {
    if (!resolvedAllowDiscussion && conversationMode !== "comentarios") {
      setConversationMode("comentarios");
    }
  }, [resolvedAllowDiscussion, conversationMode]);

  const handleCommentOrderChange = (nextOrder) => {
    setCommentOrder(nextOrder === "top" ? "top" : "recientes");
  };

  const handleDiscussionLinkToggle = () => {
    setIsAddingDiscussionLink((previous) => !previous);
  };

  const handleDiscussionLinkConfirm = () => {
    const value = discussionLinkDraft.trim();
    if (!value) return;

    setDiscussionAttachments((previous) => ({
      ...previous,
      links: [...(previous.links ?? []), value],
    }));
    setDiscussionLinkDraft("");
    setIsAddingDiscussionLink(false);
    setDiscussionError(false);
  };

  const handleDiscussionMediaRemove = (mediaId) => {
    setDiscussionAttachments((previous) => ({
      ...previous,
      media: (previous.media ?? []).filter((item) => item.id !== mediaId),
    }));
  };

  const handleDiscussionLinkRemove = (index) => {
    setDiscussionAttachments((previous) => ({
      ...previous,
      links: (previous.links ?? []).filter((_, linkIndex) => linkIndex !== index),
    }));
  };

  const handleInlineCommentSubmit = async (event, sourcePost) => {
    if (event?.preventDefault) {
      event.preventDefault();
    }

    const basePost = sourcePost ?? currentPost;
    const targetPostId = basePost?.id;
    const trimmedValue = (inlineCommentValue ?? "").trim();

    if (!targetPostId || !trimmedValue) {
      return;
    }

    const nextMode = resolvedAllowDiscussion ? conversationMode : "comentarios";
    const isDiscussion = resolvedAllowDiscussion && nextMode === "discursion";
    const attachmentPayload = discussionAttachments;
    const intentPayload = discussionIntent;

    const hasEvidence =
      !isDiscussion ||
      (Array.isArray(attachmentPayload?.media) && attachmentPayload.media.length > 0) ||
      (Array.isArray(attachmentPayload?.links) && attachmentPayload.links.length > 0);
    const hasIntent = !isDiscussion || !!intentPayload;

    if (isDiscussion && (!hasEvidence || !hasIntent)) {
      setDiscussionError(true);
      return;
    }

    const payload = {
      text: trimmedValue,
      mode: nextMode,
      intent: isDiscussion ? intentPayload : undefined,
      attachments: isDiscussion ? attachmentPayload : undefined,
    };

    setIsSubmittingInlineComment(true);

    try {
      let newComment = null;

      if (typeof onCreateComment === "function") {
        newComment = await onCreateComment(targetPostId, payload);
      }

      if (!newComment) {
        newComment = {
          id: `local-comment-${Date.now()}`,
          text: trimmedValue,
          postedAt: new Date().toISOString(),
          mode: nextMode,
          intent: payload.intent,
          attachments: payload.attachments,
          replies: [],
        };
      }

      const updatedPost = {
        ...basePost,
        comments: [...(basePost.comments ?? []), newComment],
        stats: basePost.stats
          ? {
              ...basePost.stats,
              replies: (basePost.stats.replies ?? 0) + 1,
            }
          : basePost.stats,
      };

      setCurrentPost(updatedPost);
      onPostUpdate?.(updatedPost);

      // reset composer
      setInlineCommentValue("");
      setDiscussionAttachments({ media: [], links: [] });
      setDiscussionError(false);
      setDiscussionIntent("aclarar");
    } catch (error) {
      console.error("No se pudo publicar el comentario", error);
    } finally {
      setIsSubmittingInlineComment(false);
    }
  };

  const handleDiscussionFilesSelected = async (event) => {
    const files = Array.from(event?.target?.files ?? []);
    if (!files.length) return;

    const remainingSlots = Math.max(4 - (discussionAttachments.media?.length ?? 0), 0);
    if (remainingSlots <= 0) return;

    const validationResults = await Promise.all(
      files.map(async (file) => {
        try {
          const result = await validateMediaFile(file);
          return { file, ...result };
        } catch (error) {
          console.error("No se pudo validar el archivo multimedia", error);
          return { file, isValid: false, reason: "format" };
        }
      })
    );

    const validFiles = validationResults
      .filter((result) => result.isValid)
      .slice(0, remainingSlots);
    const invalidFiles = validationResults.filter((result) => !result.isValid);

    if (invalidFiles.length) {
      invalidFiles.forEach((result) => {
        showFeedback?.({
          message: getMediaValidationMessage(result.file, result.reason),
        });
      });
    }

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
    if (event?.target) {
      // eslint-disable-next-line no-param-reassign
      event.target.value = "";
    }
  };


  useEffect(() => {
    if (conversationMode !== "discursion") {
      setDiscussionError(false);
      return;
    }

    const hasEvidence =
      (Array.isArray(discussionAttachments?.media) && discussionAttachments.media.length > 0) ||
      (Array.isArray(discussionAttachments?.links) && discussionAttachments.links.length > 0);

    if (hasEvidence && discussionError) {
      setDiscussionError(false);
    }
  }, [conversationMode, discussionAttachments, discussionError]);

  const renderDiscussionToolbar = () => (
    <FeedDetailDiscussionToolbar
      discussionIntent={discussionIntent}
      discussionAttachments={discussionAttachments}
      discussionError={discussionError}
      isAddingDiscussionLink={isAddingDiscussionLink}
      discussionLinkDraft={discussionLinkDraft}
      discussionIntentOptions={DISCUSSION_INTENT_OPTIONS}
      onIntentChange={setDiscussionIntent}
      onFileSelect={handleDiscussionFilesSelected}
      onToggleLinkInput={handleDiscussionLinkToggle}
      onRemoveMedia={handleDiscussionMediaRemove}
      onRemoveLink={handleDiscussionLinkRemove}
      onLinkDraftChange={setDiscussionLinkDraft}
      onConfirmLink={handleDiscussionLinkConfirm}
    />
  );

  const isDiscussionMode = resolvedAllowDiscussion && conversationMode === "discursion";
  const hasDiscussionEvidence = useMemo(() => {
    if (!isDiscussionMode) return true;

    return (
      (Array.isArray(discussionAttachments?.media) && discussionAttachments.media.length > 0) ||
      (Array.isArray(discussionAttachments?.links) && discussionAttachments.links.length > 0)
    );
  }, [discussionAttachments, isDiscussionMode]);

  const composerPlaceholder = isDiscussionMode
    ? "Escribe una aportación pública"
    : "Escribe un comentario público…";

  const composerAriaLabel = isDiscussionMode
    ? "Añade una discursión con evidencias"
    : "Escribe un comentario público";

  const composerSubmitLabel = isDiscussionMode
    ? "Aportar"
    : isSubmittingInlineComment
      ? "Comentando..."
      : "Comentar";

  const allComments = useMemo(() => currentPost?.comments ?? [], [currentPost]);
  const filteredComments = useMemo(() => {
    if (!resolvedAllowDiscussion) {
      return allComments;
    }

    if (conversationMode === "discursion") {
      return allComments.filter((comment) => comment.mode === "discursion");
    }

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

        const aDate = new Date(a.postedAt ?? 0).getTime();
        const bDate = new Date(b.postedAt ?? 0).getTime();
        return bDate - aDate;
      });
    }

    return base.sort((a, b) => {
      const aDate = new Date(a.postedAt ?? 0).getTime();
      const bDate = new Date(b.postedAt ?? 0).getTime();
      return bDate - aDate;
    });
  }, [commentOrder, filteredComments, localReplies]);

  const replyCollections = useMemo(() => {
    const collections = {};

    (currentPost?.comments ?? []).forEach((comment) => {
      const mergedReplies = [
        ...(comment.replies ?? []).map((reply) => ({
          ...reply,
          relativeTime: (reply.postedAt || reply.time)
            ? formatRelativeTime(reply.postedAt ?? reply.time)
            : reply.relativeTime,
        })),
        ...(localReplies[comment.id] ?? []).map((reply) => ({
          ...reply,
          relativeTime: (reply.postedAt || reply.time)
            ? formatRelativeTime(reply.postedAt ?? reply.time)
            : reply.relativeTime,
        })),
      ];

      collections[comment.id] = mergedReplies;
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
    setThreadNotice({
      commentId: selectedCommentId,
      displayName: selectedComment?.displayName ?? "",
    });
  } else {
    setThreadNotice(null);
  }
}, [selectedCommentId, selectedReplies?.length, selectedComment?.displayName]);

  const preparedComments = useMemo(
    () =>
      orderedComments.map((comment) => {
        const mergedReplies = replyCollections[comment.id] ?? comment.replies ?? [];
        const attachmentCount =
          (comment.attachments?.media?.length ?? 0) + (comment.attachments?.links?.length ?? 0);
        const resolvedDate = comment.postedAt ?? comment.time;
        const relativeTime = resolvedDate ? formatRelativeTime(resolvedDate) : comment.relativeTime;
        const displayTime = relativeTime ?? comment.relativeTime ?? comment.time;

        return {
          ...comment,
          replies: mergedReplies,
          attachmentCount,
          mediaItems: mapCommentMediaItems(comment),
          relativeTime,
          time: displayTime,
        };
      }),
    [orderedComments, replyCollections]
  );

  const isComposerSubmitDisabled =
    isSubmittingInlineComment || !inlineCommentValue.trim() || (isDiscussionMode && !hasDiscussionEvidence);

  const renderReactionButtons = ({
    reaction,
    onLike,
    onDislike,
  }) => (
    <>
      <FeedItemCommentActionButton
        label="Me gusta"
        title="Me gusta"
        icon="fa-regular fa-thumbs-up"
        activeIcon="fa-solid fa-thumbs-up"
        count={reaction?.likes ?? 0}
        isActive={reaction?.liked}
        onClick={onLike}
      />
      <FeedItemCommentActionButton
        label="No me gusta"
        title="No me gusta"
        icon="fa-regular fa-thumbs-down"
        activeIcon="fa-solid fa-thumbs-down"
        count={reaction?.dislikes ?? 0}
        isActive={reaction?.disliked}
        onClick={onDislike}
      />
    </>
  );

  const shouldRenderContent = Boolean(currentPost);
  const buildInlineMediaItems = useCallback((entry, entryIndex = 0) => {
    if (!entry) return [];

    const items = [];
    let localIndex = 0;
    const entryId = entry?.id ?? `page-${entryIndex}`;
    const isPageEntry = Boolean(entry?.isPage);
    const mediaOrigin = isPageEntry ? "page" : "post";
    const pageId = isPageEntry ? entry?.id ?? null : null;
    const pageIndex = isPageEntry ? entryIndex : null;

    if (entry.media) {
      const mediaIsVideo = typeof entry.media === "object" && entry.media.type === "video";
      const mediaUrl = typeof entry.media === "string" ? entry.media : entry.media.url;

      if (mediaUrl) {
        items.push({
          id: entry.id ? `${entry.id}-media-main` : `${entryId}-media-main`,
          url: mediaUrl,
          alt: entry.mediaAlt ?? entry.media?.alt ?? "Contenido relacionado con la publicación",
          type: mediaIsVideo ? "video" : "image",
          poster:
            entry.media?.poster ?? entry.media?.previewUrl ?? entry.media?.thumbnail,
          aspectRatio: entry.media?.aspectRatio ?? null,
          objectFit: entry.media?.objectFit ?? null,
          localIndex,
          origin: mediaOrigin,
          pageId,
          pageIndex,
        });
        localIndex += 1;
      }
    }

    if (Array.isArray(entry.attachments?.media)) {
      entry.attachments.media.forEach((item) => {
        const url =
          (typeof item === "string" && item) ||
          item?.url ||
          item?.previewUrl ||
          item?.src;

        if (!url) return;

        items.push({
          id: item?.id ?? `${entryId}-attachment-${localIndex}`,
          url,
          alt: item?.alt ?? entry.mediaAlt ?? "Contenido relacionado con la publicación",
          type: item?.type ?? "image",
          poster: item?.poster ?? item?.thumbnail ?? item?.previewUrl,
          aspectRatio: item?.aspectRatio ?? null,
          objectFit: item?.objectFit ?? null,
          localIndex,
          origin: mediaOrigin,
          pageId,
          pageIndex,
        });
        localIndex += 1;
      });
    }

    return items;
  }, []);

  const buildAggregatedViewerMediaItems = useCallback((targetPost) => {
    if (!targetPost) return [];

    const rootItems = buildInlineMediaItems(targetPost, 0);
    const pages = Array.isArray(targetPost.pages) ? targetPost.pages : [];
    if (!pages.length) {
      return rootItems;
    }

    const pageItems = pages.flatMap((page, pageIndex) =>
      buildInlineMediaItems({ ...page, isPage: true }, pageIndex)
    );

    return [...rootItems, ...pageItems];
  }, [buildInlineMediaItems]);
  const postPages = useMemo(() => {
    if (Array.isArray(currentPost?.pages)) {
      return currentPost.pages;
    }
    if (Array.isArray(resolvedPost?.pages)) {
      return resolvedPost.pages;
    }
    return [];
  }, [currentPost?.pages, resolvedPost?.pages]);

  const activeMediaKey = useMemo(() => {
    if (!activeMediaState?.origin) return null;
    if (activeMediaState.origin === "post") {
      return `post:${currentPost?.id ?? resolvedPost?.id ?? "post"}`;
    }
    const pageId = activeMediaState.pageId ?? null;
    if (pageId) return `page:${pageId}`;
    if (Number.isFinite(activeMediaState.pageIndex)) {
      return `page:index:${activeMediaState.pageIndex}`;
    }
    return null;
  }, [activeMediaState?.origin, activeMediaState?.pageId, activeMediaState?.pageIndex, currentPost?.id, resolvedPost?.id]);

  const isActivePost = activeMediaState?.origin === "post";
  const isActivePage = useCallback(
    (page, index) => {
      if (activeMediaState?.origin !== "page") return false;
      if (activeMediaState.pageId && page?.id) {
        return page.id === activeMediaState.pageId;
      }
      if (Number.isFinite(activeMediaState.pageIndex)) {
        return index === activeMediaState.pageIndex;
      }
      return false;
    },
    [activeMediaState]
  );

  useEffect(() => {
    if (!activeMediaKey) {
      activeItemKeyRef.current = null;
      return;
    }
    if (activeItemKeyRef.current === activeMediaKey) return;
    activeItemKeyRef.current = activeMediaKey;

    const target = activeItemRef.current;
    if (!target) return;

    const root = visibilityRootRef?.current ?? scrollRef.current;
    if (!root) return;

    const rootRect =
      root === window
        ? { top: 0, bottom: window.innerHeight }
        : root.getBoundingClientRect();
    const targetRect = target.getBoundingClientRect();

    const isFullyVisible =
      targetRect.top >= rootRect.top && targetRect.bottom <= rootRect.bottom;

    if (!isFullyVisible) {
      target.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }
  }, [activeMediaKey, visibilityRootRef]);

  useEffect(() => {
    if (!selectedCommentId) {
      return;
    }

    const postId = currentPost?.id ?? resolvedPost?.id ?? null;
    const lastScroll = lastAutoScrollCommentRef.current;
    if (lastScroll.postId === postId && lastScroll.commentId === selectedCommentId) {
      return;
    }

    const root = scrollRef.current;
    if (!root) {
      return;
    }

    requestAnimationFrame(() => {
      const target = root.querySelector(`[data-comment-id="${selectedCommentId}"]`);
      if (!target) {
        return;
      }
      target.scrollIntoView({ behavior: "smooth", block: "center" });
      lastAutoScrollCommentRef.current = { postId, commentId: selectedCommentId };
    });
  }, [currentPost?.id, resolvedPost?.id, selectedCommentId]);
  const handleInlineMediaSelect = useCallback((payload = {}) => {
    setInlineViewerState((previous) => {
      if (!previous.mediaItems.length) return previous;

      const explicitIndex = Number.isFinite(payload?.mediaIndex)
        ? payload.mediaIndex
        : Number.isFinite(payload?.localIndex)
          ? payload.localIndex
          : null;
      let nextIndex = explicitIndex ?? -1;

      if (nextIndex < 0 && payload?.id) {
        nextIndex = previous.mediaItems.findIndex((mediaItem) => mediaItem.id === payload.id);
      }

      if (nextIndex < 0 && payload?.url) {
        nextIndex = previous.mediaItems.findIndex((mediaItem) => mediaItem.url === payload.url);
      }

      if (nextIndex < 0 || nextIndex >= previous.mediaItems.length) {
        return previous;
      }

      return {
        ...previous,
        activeIndex: nextIndex,
      };
    });
  }, []);

  const handleInlineMediaClick = useCallback(
    (targetPost, entryIndex, payload = {}) => {
      if (typeof onMediaSelect === "function") {
        onMediaSelect(payload);
        return;
      }

      const viewerSourcePost = currentPost ?? resolvedPost ?? targetPost;
      const viewerMediaItems = buildAggregatedViewerMediaItems(viewerSourcePost);
      if (!viewerMediaItems.length) {
        return;
      }

      const explicitIndex = Number.isFinite(payload?.mediaIndex)
        ? payload.mediaIndex
        : null;
      let nextIndex = explicitIndex ?? -1;

      if (nextIndex < 0 && payload?.id) {
        nextIndex = viewerMediaItems.findIndex((mediaItem) => mediaItem.id === payload.id);
      }

      if (nextIndex < 0 && payload?.url) {
        nextIndex = viewerMediaItems.findIndex((mediaItem) => mediaItem.url === payload.url);
      }

      if (nextIndex < 0 && payload?.origin) {
        nextIndex = viewerMediaItems.findIndex((mediaItem) => {
          if (mediaItem.origin !== payload.origin) return false;
          if (payload.origin === "page") {
            if (payload.pageId && mediaItem.pageId) {
              return mediaItem.pageId === payload.pageId && mediaItem.localIndex === payload.localIndex;
            }
            if (Number.isFinite(payload.pageIndex)) {
              return mediaItem.pageIndex === payload.pageIndex && mediaItem.localIndex === payload.localIndex;
            }
          }
          if (payload.origin === "post") {
            return mediaItem.localIndex === payload.localIndex;
          }
          return false;
        });
      }

      if (nextIndex < 0 || nextIndex >= viewerMediaItems.length) {
        const entryMediaItems = buildInlineMediaItems(targetPost, entryIndex);
        if (entryMediaItems.length) {
          const firstEntryMedia = entryMediaItems[0];
          nextIndex = viewerMediaItems.findIndex((mediaItem) => mediaItem.id === firstEntryMedia.id);
        }
      }

      if (nextIndex < 0 || nextIndex >= viewerMediaItems.length) {
        nextIndex = 0;
      }

      setInlineViewerState({
        isOpen: true,
        mediaItems: viewerMediaItems,
        activeIndex: nextIndex,
        mediaPlaybackState: {},
        item: viewerSourcePost ?? null,
        showComments: false,
      });
    },
    [buildAggregatedViewerMediaItems, buildInlineMediaItems, currentPost, onMediaSelect, resolvedPost]
  );

  const containerClassName = [
  styles.postDetail,
  isCompact ? styles.postDetailCompact : "",
  hideHeader ? styles.postDetailNoHeader : "",
  className,
]
  .filter(Boolean)
  .join(" ");

  const commentThreadVisibilityProps = shouldRenderContent
    ? {
        visibilityRoot: visibilityRootEl,
        visibilityRootRef: visibilityRootRef ?? scrollRef,
        visibilityRootMargin,
        variant: isCompact ? "compact" : "default",
      }
    : {};

  const conversationHeader = (
    <FeedDetailConversationHeader
      allowDiscussion={resolvedAllowDiscussion}
      isDiscussionMode={isDiscussionMode}
      commentOrder={commentOrder}
      onConversationModeToggle={handleConversationModeToggle}
      onCommentOrderChange={handleCommentOrderChange}
    />
  );

  const renderMiniHeader = (targetPost, options = {}) => (
    <FeedDetailMiniPostSection
      post={targetPost ?? currentPost ?? resolvedPost}
      pageLabel={options.pageLabel ?? null}
      showActions={options.showActions ?? mergedContentComponentProps?.showActions}
      entryIndex={options.entryIndex ?? 0}
      hideTimestampDivider={options.hideTimestampDivider ?? false}
      showReputation={options.resolvedShowReputationRow ?? resolvedShowReputation}
      onOpenProfile={resolvedOpenProfile}
      onMediaSelect={(payload) => handleInlineMediaClick(targetPost, options.entryIndex ?? 0, payload)}
      buildInlineMediaItems={buildInlineMediaItems}
      isCompact={isCompact}
      discussionShortcutProps={discussionShortcutProps}
      mergedContentComponentProps={mergedContentComponentProps}
      handleOpenReplyModal={handleOpenReplyModal}
    />
  );

  const commentComposer = (
    <FeedDetailCommentComposer
      currentUserAvatarUrl={CURRENT_USER_AVATAR_URL}
      currentUserInitials={CURRENT_USER_INITIALS}
      inlineComposerRef={inlineComposerRef}
      inlineCommentValue={inlineCommentValue}
      setInlineCommentValue={setInlineCommentValue}
      composerPlaceholder={composerPlaceholder}
      composerAriaLabel={composerAriaLabel}
      resolvedAllowDiscussion={resolvedAllowDiscussion}
      isDiscussionMode={isDiscussionMode}
      renderDiscussionToolbar={renderDiscussionToolbar}
      resolvedCommentComposerExtras={resolvedCommentComposerExtras}
      isComposerSubmitDisabled={isComposerSubmitDisabled}
      handleInlineCommentSubmit={handleInlineCommentSubmit}
      composerSubmitLabel={composerSubmitLabel}
    />
  );

  const postThreadContextValue = {
    selectedCommentId,
    selectedComment,
    selectedReplies,
    onSelectComment: handleCommentSelect,
    onReplySelect: handleReplyTargetSelect,
    commentReactions,
    replyReactions,
    onCommentLike: (commentId) => toggleCommentReaction(commentId, "like"),
    onCommentDislike: (commentId) => toggleCommentReaction(commentId, "dislike"),
    onReplyLike: (commentId, replyId) => toggleReplyReaction(commentId, replyId, "like"),
    onReplyDislike: (commentId, replyId) =>
      toggleReplyReaction(commentId, replyId, "dislike"),
    renderReactionButtons,
  };

  const focusInlineComposer = () => {
    if (!inlineComposerRef?.current) return;
    inlineComposerRef.current.scrollIntoView({ behavior: "smooth", block: "center" });
    inlineComposerRef.current.focus?.();
  };

  if (!shouldRenderContent) {
    return null;
  }

  return (
    <PostProfileProvider onOpenProfile={resolvedOpenProfile}>
      <PostThreadProvider value={postThreadContextValue}>
      <div ref={containerRef} className={`${containerClassName}`.trim()}>
      {!hideHeader ? (
        <FeedDetailHeader
              backButtonAriaLabel={resolvedBackButtonAriaLabel}
          title={resolvedTitle}
          onBack={handleBackClick}
          shouldShowReply={shouldRenderContent && !isComposerInView}
          onReply={handleOpenReplyModal}
        />
      ) : null}

      <FeedDetailMeta
        threadNotice={threadNotice}
        isThreadNoticeDocked={isThreadNoticeDocked}
        threadNoticeBarRef={threadNoticeBarRef}
          onDismiss={handleThreadNoticeDismiss}
      />


      <FeedDetailBody
          scrollRef={scrollRef}
        postBlock={(
          <FeedDetailPrimaryPostBlock
            isActivePost={isActivePost}
            setActiveItemRef={setActiveItemRef}
            renderMiniHeader={renderMiniHeader}
            currentPost={currentPost}
            resolvedPost={resolvedPost}
            resolvedShowPageLabel={resolvedShowPageLabel}
            mergedContentComponentProps={mergedContentComponentProps}
          />
        )}
        afterPost={
          resolvedRenderAfterPost
            ? typeof resolvedRenderAfterPost === "function"
              ? resolvedRenderAfterPost({ post: currentPost ?? resolvedPost })
              : resolvedRenderAfterPost
            : null
        }
        pages={
          <FeedDetailPagesList
            postPages={postPages}
            currentPost={currentPost}
            isActivePage={isActivePage}
            setActiveItemRef={setActiveItemRef}
            renderMiniHeader={renderMiniHeader}
            resolvedShowPageLabel={resolvedShowPageLabel}
          />
        }
        hideConversation={resolvedHideConversation}
        conversationHeader={conversationHeader}
        commentComposer={commentComposer}
        preparedComments={preparedComments}
        commentThreadVisibilityProps={commentThreadVisibilityProps}
        threadNotice={threadNotice}
        onDismissThreadNotice={handleThreadNoticeDismiss}
        onThreadNoticeVisuals={handleThreadNoticeVisuals}
        isDiscussionMode={isDiscussionMode}
      />
      <FeedDetailFooter
        hideConversation={resolvedHideConversation}
        isReplyModalOpen={isReplyModalOpen}
        onCloseReplyModal={handleCloseReplyModal}
        onReplySubmit={handleReplySubmit}
        post={currentPost}
        allowDiscussion={resolvedAllowDiscussion}
        replyModalProps={resolvedReplyModalProps}
      />
      {inlineViewerState.isOpen && inlineViewerState.mediaItems.length ? (
        <FeedMediaViewer
          item={inlineViewerState.item ?? currentPost ?? resolvedPost}
          mediaItems={inlineViewerState.mediaItems}
          activeIndex={inlineViewerState.activeIndex}
          totalMediaCount={inlineViewerState.mediaItems.length}
          showComments={inlineViewerState.showComments}
          onClose={() =>
            setInlineViewerState((previous) => ({
              ...previous,
              isOpen: false,
              showComments: false,
            }))
          }
          onToggleComments={() =>
            setInlineViewerState((previous) => ({
              ...previous,
              showComments: !previous.showComments,
            }))
          }
          onNext={() =>
            setInlineViewerState((previous) => {
              if (!previous.mediaItems.length) return previous;
              return {
                ...previous,
                activeIndex: (previous.activeIndex + 1) % previous.mediaItems.length,
              };
            })
          }
          onPrevious={() =>
            setInlineViewerState((previous) => {
              if (!previous.mediaItems.length) return previous;
              const length = previous.mediaItems.length;
              return {
                ...previous,
                activeIndex: (previous.activeIndex - 1 + length) % length,
              };
            })
          }
          onOpenProfile={resolvedOpenProfile}
          mediaPlaybackState={inlineViewerState.mediaPlaybackState}
          onMediaPlaybackStateChange={(mediaId, payload) => {
            if (!mediaId) return;
            setInlineViewerState((previous) => ({
              ...previous,
              mediaPlaybackState: {
                ...previous.mediaPlaybackState,
                [mediaId]: {
                  ...(previous.mediaPlaybackState?.[mediaId] || { time: 0, isPlaying: false }),
                  ...payload,
                },
              },
            }));
          }}
          onSelectMedia={handleInlineMediaSelect}
          DetailPanelComponent={resolvedConfig.DetailPanelComponent}
          detailPanelProps={resolvedConfig.buildDetailPanelProps?.(inlineViewerState.item ?? currentPost ?? resolvedPost) ?? {}}
        />
      ) : null}
      </div>
      </PostThreadProvider>
    </PostProfileProvider>
  );

}

export default FeedDetailPanel;
