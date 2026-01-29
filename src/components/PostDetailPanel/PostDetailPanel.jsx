import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { Post } from "../Post";
import IconButton from "../IconButton";
import styles from "./PostDetailPanel.module.css";
import CommentReactionButtons from "../Post/CommentReactionButtons";
import { formatAbsoluteTime, formatRelativeTime } from "../../shared/utils/date";
import PostComments from "../Post/PostComments/PostComments";
import { TabsNav } from "../TabsNav";
import PostActions from "../Post/PostActions/PostActions";
import ReplyModal from "../ReplyModal/ReplyModal";
import PostVideoPlayer from "../PostVideoPlayer/PostVideoPlayer";
import { useFeedback } from "../../shared/contexts/FeedbackContext";
import { getReputationState } from "../../shared/utils/reputation";
import {
  getMediaValidationMessage,
  validateMediaFile,
} from "../../shared/utils/mediaValidation";
import { CURRENT_PROFILE_HANDLE, normalizeProfileHandle } from "../../shared/data/profiles";
const CURRENT_USER_INITIALS = "TU";
const CURRENT_USER_AVATAR_URL =
  "https://images.unsplash.com/photo-1521737604893-d14cc237f11d?auto=format&fit=crop&w=200&q=80";

const COMMENT_ORDER_TABS = [
  { id: "top", label: "Top" },
  { id: "recientes", label: "Recientes" },
];

const DISCUSSION_INTENT_OPTIONS = [
  { id: "aclarar", label: "Aclarar", icon: "fa-regular fa-lightbulb" },
  { id: "refutar", label: "Refutar", icon: "fa-regular fa-shield-halved" },
];

const formatMention = (handle, displayName) => {
  const normalizedHandle = handle?.trim();
  if (normalizedHandle) {
    return normalizedHandle.startsWith("@") ? normalizedHandle : `@${normalizedHandle}`;
  }

  const normalizedName = displayName?.trim();
  return normalizedName ? `@${normalizedName}` : "";
};

const normalizeReplyDraft = (value, target) => {
  const mention = target ? formatMention(target.handle, target.displayName) : "";
  const baseValue = typeof value === "string" ? value : "";

  if (!mention) return baseValue;

  const trimmedValue = baseValue.replace(/^\s+/, "");
  const withoutExistingMention = trimmedValue.replace(/^@\S+\s*/, "").trimStart();

  if (!withoutExistingMention) {
    return `${mention} `;
  }

  return `${mention} ${withoutExistingMention}`;
};

const buildReplyTargetKey = (target) => {
  if (!target) return null;
  return `${target.commentId}:${target.replyId ?? "comment"}`;
};

/**
 * Panel reutilizable que muestra una publicación con su conversación expandida.
 * Replica el diseño existente en Inicio e introduce callbacks parametrizables
 * para que distintas vistas controlen la navegación y acciones del encabezado.
 */
export function PostDetailPanel({
  className = "",
  title = "Noticia",
  backButtonAriaLabel = "Volver a la vista anterior",
  onBack,
  post,
  onCreateComment,
  onPostUpdate,
  onEditPost,
  onOpenProfile,
  postComponentProps = {},
  visibilityRootRef,
  variant = "default",
  initialConversationMode = "comentarios",
  initialSelectedCommentId = null,
  autoFocusComposer = false,
  onMediaSelect,
  activeMediaState = null,
  renderAfterPost = null,
  showComposerAttachments = false,
  commentStanceOptions = [],
  commentStanceValue = null,
  onCommentStanceChange,
  onAddCommentStance,

  // ✅ NUEVO
  hideHeader = false,
  useMiniPostHeader = false,
  allowDiscussion = true,
  showReputation = true,
}) {

  const isCompact = variant === "compact";

  const containerRef = useRef(null);
  const inlineComposerRef = useRef(null);
  const commentComposerRef = useRef(null);
  const [currentPost, setCurrentPost] = useState(post ?? null);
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
  const [isReplyModalOpen, setIsReplyModalOpen] = useState(false);
  const [replyDrafts, setReplyDrafts] = useState({});
  const [localReplies, setLocalReplies] = useState({});
  const [commentReactions, setCommentReactions] = useState({});
  const [replyReactions, setReplyReactions] = useState({});
  const [isComposerFocused, setIsComposerFocused] = useState(false);
  const [isComposerInView, setIsComposerInView] = useState(true);
  const [threadNotice, setThreadNotice] = useState(null);
  const [isAddingStance, setIsAddingStance] = useState(false);
  const [stanceDraft, setStanceDraft] = useState("");
  const resolvedStanceOptions = useMemo(
    () => (Array.isArray(commentStanceOptions) ? commentStanceOptions : []),
    [commentStanceOptions]
  );
  const customStanceOption = useMemo(
    () =>
      resolvedStanceOptions.find((option) => option?.id?.startsWith("custom-")) ?? null,
    [resolvedStanceOptions]
  );
  const scrollRef = useRef(null);
  const activeItemRef = useRef(null);
  const activeItemKeyRef = useRef(null);
  const lastAutoScrollCommentRef = useRef({ postId: null, commentId: null });
  const [visibilityRootEl, setVisibilityRootEl] = useState(null);
  const [visibilityRootMargin, setVisibilityRootMargin] = useState("0px 0px 0px 0px");
  const scrollKey = `post-detail-scroll:${currentPost?.id ?? "unknown"}`;
  const [isThreadNoticeDocked, setIsThreadNoticeDocked] = useState(false);
  const { showFeedback } = useFeedback();
  const setActiveItemRef = useCallback((node) => {
    if (node) {
      activeItemRef.current = node;
    }
  }, []);

  // ✅ En vez de guardar visuals en state (que re-renderiza), los guardamos en refs.
const threadNoticeBarRef = useRef(null);
const threadNoticeVisualsRef = useRef({ progress: 0, dockY: 0, interactive: false });
const threadNoticeRafRef = useRef(null);

// ✅ Aplica las CSS vars directamente al DOM (sin re-render)
const flushThreadNoticeVisuals = useCallback(() => {
  threadNoticeRafRef.current = null;

  const el = threadNoticeBarRef.current;
  if (!el) return;

  const { progress, dockY, interactive } = threadNoticeVisualsRef.current;

  el.style.setProperty("--thread-notice-progress", String(progress ?? 0));
  el.style.setProperty("--thread-notice-dock-y", `${dockY ?? 0}px`);
  el.dataset.interactive = interactive ? "true" : "false";
}, []);

// ✅ Limpieza: si el componente se desmonta, cancelamos el RAF pendiente
useEffect(() => {
  return () => {
    if (threadNoticeRafRef.current != null) {
      cancelAnimationFrame(threadNoticeRafRef.current);
    }
  };
}, []);

// ✅ Cuando la bar aparece (docked), aplicamos el último estado guardado
useLayoutEffect(() => {
  if (threadNotice && isThreadNoticeDocked) {
    flushThreadNoticeVisuals();
  }
}, [threadNotice, isThreadNoticeDocked, flushThreadNoticeVisuals]);

  const handleOpenReplyModal = () => {
    setIsReplyModalOpen(true);
  };

  const handleCloseReplyModal = () => {
    setIsReplyModalOpen(false);
  };

  const handleReplySubmit = () => {
    setIsReplyModalOpen(false);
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
    : allowDiscussion
      ? {
          showDiscussionShortcut: true,
          onOpenDiscussion: handleOpenReplyModal,
        }
      : {};
  const resolvedPostComponentProps = {
    variant: postComponentProps?.variant ?? (isCompact ? "compact" : "default"),
    ...postComponentProps,
    postActionsProps: {
      ...postComponentProps?.postActionsProps,
      ...discussionShortcutProps,
    },
    showReputation: postComponentProps?.showReputation ?? showReputation,
    allowDiscussion: postComponentProps?.allowDiscussion ?? allowDiscussion,
  };
  
  const handleThreadNoticeVisuals = useCallback(
  ({ docked, progress = 0, dockY = 0, interactive = false }) => {
    // Esto cambia poco: OK en state
    setIsThreadNoticeDocked((prev) => (prev === docked ? prev : docked));

    // Esto cambia MUCHÍSIMO mientras scrolleas: NO state, solo ref + RAF
    threadNoticeVisualsRef.current = { progress, dockY, interactive };

    if (threadNoticeRafRef.current == null) {
      threadNoticeRafRef.current = requestAnimationFrame(flushThreadNoticeVisuals);
    }
  },
  [flushThreadNoticeVisuals]
);


 const handleThreadNoticeDismiss = useCallback(() => {
  setSelectedCommentId(null);
  setThreadNotice(null);
  setIsThreadNoticeDocked(false);

  // reset visuals en ref y aplicamos al DOM
  threadNoticeVisualsRef.current = { progress: 0, dockY: 0, interactive: false };
  flushThreadNoticeVisuals();
}, [flushThreadNoticeVisuals]);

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

    setCurrentPost(post ?? null);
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
    setReplyDrafts({});
    setLocalReplies({});
    setCommentReactions({});
    setReplyReactions({});
    setIsComposerFocused(false);
    setThreadNotice(null);

    if (autoFocusComposer && nextMode === "discursion") {
      requestAnimationFrame(() => {
        focusInlineComposer();
      });
    }
  }, [autoFocusComposer, initialConversationMode, initialSelectedCommentId, post]);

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
      rootEl?.querySelector?.(`.${styles.threadNoticeBar}`) ??
      document.querySelector?.(`.${styles.threadNoticeBar}`) ??
      null;
    const headerEl = containerRef.current?.querySelector?.(`.${styles.postDetailHeader}`) ?? null;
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
    if (!allowDiscussion) {
      return;
    }
    setConversationMode((previous) =>
      previous === "discursion" ? "comentarios" : "discursion"
    );
    setDiscussionError(false);
  };

  useEffect(() => {
    if (!allowDiscussion && conversationMode !== "comentarios") {
      setConversationMode("comentarios");
    }
  }, [allowDiscussion, conversationMode]);

  const handleCommentOrderChange = (nextOrder) => {
    setCommentOrder(nextOrder === "top" ? "top" : "recientes");
  };

  const handleDiscussionLinkToggle = () => {
    setIsAddingDiscussionLink((previous) => !previous);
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

    const nextMode = allowDiscussion ? conversationMode : "comentarios";
    const isDiscussion = allowDiscussion && nextMode === "discursion";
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

  const isDiscussionMode = allowDiscussion && conversationMode === "discursion";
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
    if (!allowDiscussion) {
      return allComments;
    }

    if (conversationMode === "discursion") {
      return allComments.filter((comment) => comment.mode === "discursion");
    }

    return allComments.filter((comment) => comment.mode !== "discursion");
  }, [allComments, allowDiscussion, conversationMode]);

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

  const renderReactionButtons = (props) => <CommentReactionButtons {...props} />;

  const shouldRenderContent = Boolean(currentPost);
  const buildInlineMediaItems = useCallback((entry, entryIndex = 0) => {
    if (!entry) return [];

    const items = [];
    let localIndex = 0;
    const entryId = entry?.id ?? `page-${entryIndex}`;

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
        });
        localIndex += 1;
      });
    }

    return items;
  }, []);
  const postPages = useMemo(() => {
    if (Array.isArray(currentPost?.pages)) {
      return currentPost.pages;
    }
    if (Array.isArray(post?.pages)) {
      return post.pages;
    }
    return [];
  }, [currentPost?.pages, post?.pages]);

  const activeMediaKey = useMemo(() => {
    if (!activeMediaState?.origin) return null;
    if (activeMediaState.origin === "post") {
      return `post:${currentPost?.id ?? post?.id ?? "post"}`;
    }
    const pageId = activeMediaState.pageId ?? null;
    if (pageId) return `page:${pageId}`;
    if (Number.isFinite(activeMediaState.pageIndex)) {
      return `page:index:${activeMediaState.pageIndex}`;
    }
    return null;
  }, [activeMediaState?.origin, activeMediaState?.pageId, activeMediaState?.pageIndex, currentPost?.id, post?.id]);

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

    const postId = currentPost?.id ?? post?.id ?? null;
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
  }, [currentPost?.id, post?.id, selectedCommentId]);
  const containerClassName = [
  styles.postDetail,
  isCompact ? styles.postDetailCompact : "",
  hideHeader ? styles.postDetailNoHeader : "",
  className,
]
  .filter(Boolean)
  .join(" ");

  const commentThreadProps = shouldRenderContent
    ? {
        comments: preparedComments,
        selectedCommentId,
        selectedComment,
        selectedReplies,
        onSelectComment: handleCommentSelect,
        onReplySelect: handleReplyTargetSelect,
        onOpenProfile,
        commentReactions,
        replyReactions,
        onCommentLike: (commentId) => toggleCommentReaction(commentId, "like"),
        onCommentDislike: (commentId) => toggleCommentReaction(commentId, "dislike"),
        onReplyLike: (commentId, replyId) => toggleReplyReaction(commentId, replyId, "like"),
        onReplyDislike: (commentId, replyId) => toggleReplyReaction(commentId, replyId, "dislike"),
        renderReactionButtons,
        visibilityRoot: visibilityRootEl,
        visibilityRootRef: visibilityRootRef ?? scrollRef,
        visibilityRootMargin,
        variant: isCompact ? "compact" : "default",
      }
    : {};

  const commentComposerProps = commentThreadProps;

  const renderConversationHeader = () => (
    <div className={styles.commentsHeader}>
      <div className={styles.commentTitleGroup}>
        {allowDiscussion ? (
          <button
            type="button"
            className={`${styles.commentModeToggle} ${
              isDiscussionMode ? styles.commentModeToggleActive : ""
            }`.trim()}
            onClick={handleConversationModeToggle}
          >
            <i
              className={`fa-solid ${
                isDiscussionMode ? "fa-pen-nib" : "fa-comments"
              } ${styles.commentModeToggleIcon}`}
              aria-hidden="true"
            ></i>
            <span className={styles.commentModeLabel}>
              {isDiscussionMode ? "Aportaciones" : "Comentarios"}
            </span>
          </button>
        ) : (
          <span className={styles.commentModeLabel}>Comentarios</span>
        )}
      </div>
      <div className={styles.commentsHeaderActions}>
        {commentFilterOptions.length ? (
          <select
            className={styles.commentFilterSelect}
            aria-label="Filtrar comentarios"
            value={commentFilterValue}
            onChange={(event) => onCommentFilterChange?.(event.target.value)}
          >
            {commentFilterOptions.map((option) => (
              <option key={option.id} value={option.id}>
                {option.label}
              </option>
            ))}
          </select>
        ) : null}
        <TabsNav
          tabs={COMMENT_ORDER_TABS}
          activeTab={commentOrder}
          onTabChange={handleCommentOrderChange}
          ariaLabel="Ordenar comentarios"
          className={`${styles.commentsTabs} ${styles.commentModeTabs}`.trim()}
        />
      </div>
    </div>
  );

    const renderMiniHeader = (targetPost, options = {}) => {
    const p = targetPost ?? currentPost ?? post;
    if (!p) return null;

    const {
      pageLabel = null,
      showActions = resolvedPostComponentProps?.showActions,
      entryIndex = 0,
      hideTimestampDivider = false,
      showReputationRow = showReputation,
    } = options;
    const displayName = p.displayName ?? p.author?.displayName ?? "";
    const handle = p.handle ?? p.author?.handle ?? "";
    const normalizedHandle = handle ? (handle.startsWith("@") ? handle : `@${handle}`) : "";
    const avatarUrl = p.avatarUrl ?? p.avatar ?? p.author?.avatarUrl ?? p.author?.avatar ?? "";
    const initials = (displayName || handle || "??").replace("@", "").slice(0, 2).toUpperCase();
    const timestampLabel = formatAbsoluteTime(p.postedAt);
    const mediaItems = buildInlineMediaItems(p, entryIndex);
    const totalPages = Array.isArray(p.pages) ? p.pages.length + 1 : 0;
    const shouldShowReputation = showReputationRow && !p?.isPage;
    const reputationState = shouldShowReputation ? getReputationState(p) : null;
    const reputationToneClass = reputationState
      ? styles[`miniPostReputation${reputationState.status.replace("-", "")}`]
      : "";
    const reputationIconClassName = reputationState
      ? [
          reputationState.icon,
          styles.miniPostReputationIcon,
          reputationToneClass,
        ]
          .filter(Boolean)
          .join(" ")
      : "";
    const reputationLabelClassName = reputationState
      ? [styles.miniPostReputationLabel, reputationToneClass].filter(Boolean).join(" ")
      : "";
    const reputationTimeLabel = reputationState?.updatedLabel
      ? `Revisado hace ${reputationState.updatedLabel}`
      : null;

    return (
      <section className={styles.miniPostBlock} aria-label="Contenido del post">
        <div className={styles.miniPostHeaderRow}>
          <button
            type="button"
            className={styles.miniPostAvatarButton}
            onClick={(e) => {
              e.stopPropagation();
              onOpenProfile?.(p);
            }}
            aria-label={`Abrir perfil de ${displayName || handle || "la cuenta"}`}
          >
            {avatarUrl ? (
              <img src={avatarUrl} alt="" className={styles.miniPostAvatar} />
            ) : (
              <span className={styles.miniPostAvatarFallback} aria-hidden="true">
                {initials}
              </span>
            )}
          </button>

          <div className={styles.miniPostIdentity}>
            <div className={styles.miniPostTopRow}>
              <div className={styles.miniPostDisplayName}>{displayName}</div>
              {normalizedHandle ? (
                <div className={styles.miniPostHandle}>{normalizedHandle}</div>
              ) : null}
            </div>
            <div className={styles.miniPostBottomRow}>
              {shouldShowReputation && reputationState ? (
                <div className={styles.miniPostReputationRow}>
                  <i className={reputationIconClassName} aria-hidden="true"></i>
                  <span className={reputationLabelClassName}>{reputationState.label}</span>
                  {reputationTimeLabel ? (
                    <span className={styles.miniPostReputationTime}>
                      · {reputationTimeLabel}
                    </span>
                  ) : null}
                </div>
              ) : null}
              {pageLabel ? <span className={styles.miniPostPageCount}>{pageLabel}</span> : null}
              {!pageLabel && totalPages > 1 ? (
                <span className={styles.miniPostPageCount}>{totalPages} páginas</span>
              ) : null}
            </div>
          </div>
        </div>

        {/* ✅ CLAVE: texto debajo de avatar+nombre+handle, sin sangría */}
        {p.text ? <p className={styles.miniPostText}>{p.text}</p> : null}
        {mediaItems.length ? renderMiniMediaGrid(mediaItems) : null}
        {timestampLabel ? (
          <div
            className={[
              styles.miniPostTimestampInline,
              hideTimestampDivider ? styles.miniPostTimestampInlineNoDivider : "",
            ]
              .filter(Boolean)
              .join(" ")}
          >
            <time dateTime={p.postedAt}>{timestampLabel}</time>
          </div>
        ) : null}
         {/* ✅ PostActions en mini panel (solo si están habilitadas) */}
        {showActions ? (
          <div className={styles.miniPostActionsRow}>
            <PostActions
              post={p}
              stats={p.stats}
              onReply={handleOpenReplyModal}
              layout={postComponentProps?.postActionsLayout ?? "horizontal"}
              replyActive={false}
              showSave={true}
              {...discussionShortcutProps}
            />
          </div>
        ) : null}

      </section>
    );
  };

  const renderMiniMediaGrid = (mediaItems) => {
    if (!mediaItems?.length) return null;

    if (mediaItems.length === 1) {
      const item = mediaItems[0];
      return (
        <div
          className={styles.miniPostMedia}
          style={
            item.aspectRatio ? { "--media-aspect-ratio": item.aspectRatio } : undefined
          }
        >
          {item.type === "video" ? (
            <div className={styles.miniPostMediaSingle}>
              <PostVideoPlayer
                source={item.url}
                poster={item.poster}
                alt={item.alt || "Video de la publicación"}
                objectFit={item.objectFit}
                onExpand={() =>
                  onMediaSelect?.({ mediaId: item.id ?? null, mediaUrl: item.url ?? null })
                }
                variant="inline"
                controlsVariant={isCompact ? "label" : "full"}
              />
            </div>
          ) : (
            <button
              type="button"
              className={`${styles.miniPostMediaButton} ${styles.miniPostMediaSingle}`.trim()}
              onClick={() =>
                onMediaSelect?.({ mediaId: item.id ?? null, mediaUrl: item.url ?? null })
              }
              aria-label="Abrir imagen ampliada"
            >
              <img
                src={item.url}
                alt={item.alt || "Contenido visual de la publicación"}
                style={item.objectFit ? { objectFit: item.objectFit } : undefined}
              />
            </button>
          )}
        </div>
      );
    }

    const mediaGridClassName = [
      styles.miniPostMediaGrid,
      styles[`miniMediaGridCount${Math.min(mediaItems.length, 4)}`],
    ]
      .filter(Boolean)
      .join(" ");

    return (
      <div className={styles.miniPostMedia}>
        <div className={mediaGridClassName}>
          {mediaItems.slice(0, 4).map((item) => (
            <div key={item.id ?? item.url} className={styles.miniPostMediaItem}>
              {item.type === "video" ? (
                <PostVideoPlayer
                  source={item.url}
                  poster={item.poster}
                  alt={item.alt || "Video de la publicación"}
                  objectFit={item.objectFit}
                  onExpand={() =>
                    onMediaSelect?.({ mediaId: item.id ?? null, mediaUrl: item.url ?? null })
                  }
                  variant="inline"
                  controlsVariant={isCompact ? "label" : "full"}
                />
              ) : (
                <button
                  type="button"
                  className={styles.miniPostMediaButton}
                  onClick={() =>
                    onMediaSelect?.({ mediaId: item.id ?? null, mediaUrl: item.url ?? null })
                  }
                  aria-label="Abrir imagen ampliada"
                >
                  <img
                    src={item.url}
                    alt={item.alt || "Contenido visual de la publicación"}
                    style={item.objectFit ? { objectFit: item.objectFit } : undefined}
                  />
                </button>
              )}
            </div>
          ))}
        </div>
      </div>
    );
  };

  const renderDiscussionToolbar = () => (
    <div className={styles.discussionToolbar}>
      <div className={styles.discussionToolbarActions}>
        <label className={`${styles.composerActionButton} ${styles.composerActionButtonRequired}`.trim()}>
          <input
            className={styles.hiddenInput}
            type="file"
            accept="image/*,video/*"
            multiple
            onChange={handleDiscussionFilesSelected}
          />
          <i className="fa-regular fa-image" aria-hidden="true"></i>
          <span className="sr-only">Adjuntar multimedia</span>
        </label>
        <button
          type="button"
          className={`${styles.composerActionButton} ${styles.composerActionButtonRequired}`.trim()}
          onClick={handleDiscussionLinkToggle}
          aria-pressed={isAddingDiscussionLink}
        >
          <i className="fa-solid fa-link" aria-hidden="true"></i>
          <span className="sr-only">Añadir enlace</span>
        </button>
        {isDiscussionMode ? (
          <div className={styles.discussionToggleGroup}>
            {DISCUSSION_INTENT_OPTIONS.map((option) => {
              const isActive = option.id === discussionIntent;
              return (
                <button
                  key={option.id}
                  type="button"
                  className={`${styles.discussionSwitchButton} ${
                    isActive ? styles.discussionSwitchButtonActive : ""
                  }`.trim()}
                  onClick={() => setDiscussionIntent(option.id)}
                >
                  <i className={option.icon} aria-hidden="true"></i>
                  <span
                    className={
                      useMiniPostHeader
                        ? styles.discussionSwitchLabelSrOnly
                        : styles.discussionSwitchLabel
                    }
                  >
                    {option.label}
                  </span>
                </button>
              );
            })}
          </div>
        ) : null}
      </div>
    </div>
  );

  const renderComposerAttachments = () => (
    <div className={styles.discussionToolbar}>
      <div className={styles.discussionToolbarActions}>
        <label className={styles.composerActionButton}>
          <input className={styles.hiddenInput} type="file" accept="image/*,video/*" multiple />
          <i className="fa-regular fa-image" aria-hidden="true"></i>
          <span className="sr-only">Adjuntar multimedia</span>
        </label>
        <button type="button" className={styles.composerActionButton} aria-pressed={false}>
          <i className="fa-solid fa-link" aria-hidden="true"></i>
          <span className="sr-only">Añadir enlace</span>
        </button>
        {resolvedStanceOptions.length ? (
          <>
            <select
              className={styles.commentComposerStanceSelect}
              aria-label="Seleccionar postura"
              value={commentStanceValue ?? ""}
              onChange={(event) => onCommentStanceChange?.(event.target.value)}
            >
              {resolvedStanceOptions.map((option) => (
                <option key={option.id} value={option.id}>
                  {option.label}
                </option>
              ))}
            </select>
            {typeof onAddCommentStance === "function" ? (
              <button
                type="button"
                className={styles.commentComposerStanceButton}
                onClick={() =>
                  setIsAddingStance((current) => {
                    const nextState = !current;
                    setStanceDraft(nextState ? customStanceOption?.label ?? "" : "");
                    return nextState;
                  })
                }
              >
                {customStanceOption ? "Editar postura" : "Añadir postura"}
              </button>
            ) : null}
          </>
        ) : null}
      </div>
    </div>
  );

  const handleAddStance = () => {
    const trimmed = stanceDraft.trim();
    if (!trimmed || typeof onAddCommentStance !== "function") {
      return;
    }

    const newId = onAddCommentStance(trimmed);
    if (newId) {
      onCommentStanceChange?.(newId);
    }
    setStanceDraft("");
    setIsAddingStance(false);
  };

  const renderCommentComposer = () => {
    const composerClassName = [
      styles.commentComposer,
      isComposerFocused ? styles.commentComposerFocused : "",
      isCompact && isDiscussionMode ? styles.commentComposerCompactDiscussion : "",
    ]
      .filter(Boolean)
      .join(" ");

    return (
      <section
        ref={commentComposerRef}
        className={composerClassName}
        aria-label="Compositor de comentarios"
      >
      <div className={styles.commentComposerBody}>
        <div className={styles.commentComposerAvatar}>
          {CURRENT_USER_AVATAR_URL ? (
            <img src={CURRENT_USER_AVATAR_URL} alt="Avatar del autor" className={styles.commentComposerAvatarImage} />
          ) : (
            <span aria-hidden="true">{CURRENT_USER_INITIALS}</span>
          )}
        </div>
        <div className={styles.commentComposerFields}>
          {commentStanceOptions.length ? (
            <div className={styles.commentComposerStance}>
              <div className={styles.commentComposerStanceRow}>
                <select
                  className={styles.commentComposerStanceSelect}
                  aria-label="Seleccionar postura"
                  value={commentStanceValue ?? ""}
                  onChange={(event) => onCommentStanceChange?.(event.target.value)}
                >
                  {commentStanceOptions.map((option) => (
                    <option key={option.id} value={option.id}>
                      {option.label}
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  className={styles.commentComposerStanceButton}
                  onClick={() => {
                    setIsAddingStance((current) => !current);
                    setStanceDraft("");
                  }}
                >
                  Nueva postura
                </button>
              </div>
              {isAddingStance ? (
                <div className={styles.commentComposerStanceForm}>
                  <input
                    type="text"
                    className={styles.commentComposerStanceInput}
                    value={stanceDraft}
                    onChange={(event) => setStanceDraft(event.target.value)}
                    placeholder="Postura"
                    maxLength={48}
                  />
                  <div className={styles.commentComposerStanceActions}>
                    <button
                      type="button"
                      className={styles.commentComposerStanceSave}
                      onClick={handleAddStance}
                    >
                      Guardar
                    </button>
                    <button
                      type="button"
                      className={styles.commentComposerStanceCancel}
                      onClick={() => {
                        setIsAddingStance(false);
                        setStanceDraft("");
                      }}
                    >
                      Cancelar
                    </button>
                  </div>
                </div>
              ) : null}
            </div>
          ) : null}
          <div className={styles.commentComposerField}>
            <textarea
              ref={inlineComposerRef}
              className={styles.commentComposerTextarea}
              placeholder={composerPlaceholder}
              aria-label={composerAriaLabel}
              value={inlineCommentValue}
               onChange={(event) => {
                setInlineCommentValue(event.target.value);
                const el = event.target;
                el.style.height = "auto";
                el.style.height = `${el.scrollHeight}px`;
              }}
              onFocus={() => setIsComposerFocused(true)}
              onBlur={() => setIsComposerFocused(false)}
              rows={1}
            ></textarea>
          </div>
          {isAddingStance ? (
            <div className={styles.commentComposerStanceForm}>
              <input
                type="text"
                className={styles.commentComposerStanceInput}
                value={stanceDraft}
                onChange={(event) => setStanceDraft(event.target.value)}
                placeholder="Postura"
                maxLength={48}
              />
              <div className={styles.commentComposerStanceActions}>
                <button
                  type="button"
                  className={styles.commentComposerStanceSave}
                  onClick={handleAddStance}
                >
                  Guardar
                </button>
                <button
                  type="button"
                  className={styles.commentComposerStanceCancel}
                  onClick={() => {
                    setIsAddingStance(false);
                    setStanceDraft("");
                  }}
                >
                  Cancelar
                </button>
              </div>
            </div>
          ) : null}
        </div>
      </div>
      <div className={styles.commentComposerFooter}>
        <div className={styles.commentComposerActions}>
          {allowDiscussion && isDiscussionMode ? renderDiscussionToolbar() : null}
          {!allowDiscussion && showComposerAttachments ? renderComposerAttachments() : null}
          <button
            type="button"
            className={`${styles.commentSubmitButton} ${
              isComposerSubmitDisabled ? styles.commentSubmitButtonDisabled : ""
            }`.trim()}
            onClick={(event) => handleInlineCommentSubmit(event)}
            disabled={isComposerSubmitDisabled}
          >
            {composerSubmitLabel}
          </button>
        </div>
      </div>
      </section>
    );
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
    <div ref={containerRef} className={`${containerClassName}`.trim()}>
      {/* ✅ Header “Noticia” eliminado COMPLETAMENTE */}
      {!hideHeader ? (
        <header className={styles.postDetailHeader}>
          <IconButton
            className={styles.postDetailBack}
            icon="fa-solid fa-arrow-left"
            label={backButtonAriaLabel}
            onClick={handleBackClick}
          />
          <span className={styles.postDetailTitle}>{title}</span>
          {shouldRenderContent && !isComposerInView ? (
            <button
              type="button"
              className={styles.postDetailReplyButton}
              onClick={handleOpenReplyModal}
            >
              Comentar
            </button>
          ) : null}
        </header>
      ) : null}

      {threadNotice && isThreadNoticeDocked ? (
  <div
    ref={threadNoticeBarRef}
    className={styles.threadNoticeBar}
    data-interactive="false"
    style={{
      "--thread-notice-progress": 0,
      "--thread-notice-dock-y": "0px",
    }}
  >
    <span className={styles.threadNoticeAccent} aria-hidden="true"></span>
    <span className={styles.threadNoticeText}>
      Viendo respuestas de <strong>{threadNotice.displayName ?? ""}</strong>.
    </span>
    <button
      type="button"
      className={styles.threadNoticeAction}
      onClick={handleThreadNoticeDismiss}
    >
      Cerrar hilo
    </button>
  </div>
) : null}


      <div className={styles.postDetailContent}>
        <div ref={scrollRef} className={styles.postDetailScroll}>

          {/* ✅ Mini header estilo v1 cuando estamos en columna */}
          <div
            className={[
              styles.postDetailItem,
              isActivePost ? styles.activeMediaItem : "",
            ]
              .filter(Boolean)
              .join(" ")}
            ref={isActivePost ? setActiveItemRef : null}
          >
          {useMiniPostHeader
            ? renderMiniHeader(currentPost ?? post, { pageLabel: "Página 1" })
            : null}

          {/* ✅ En mini NO renders el Post normal (evitas sangrías / layout grande) */}
          {!useMiniPostHeader ? (
            <Post
                post={currentPost}
                showTimestamp
                showRelativeTime={false}
                showPageCountTag={false}
                pageTagLabel="Página 1"
                onOpenReply={focusInlineComposer}
                onOpenProfile={onOpenProfile}
                commentComposerProps={commentComposerProps}
                showDivider
                {...resolvedPostComponentProps}
              />
            ) : null}
          </div>

          {renderAfterPost
            ? typeof renderAfterPost === "function"
              ? renderAfterPost({ post: currentPost ?? post })
              : renderAfterPost
            : null}

          {postPages.length > 0 ? (
            <div className={styles.postPagesList}>
              {postPages.map((page, index) => {
                const pageKey = page.id ?? `${currentPost?.id ?? "post"}-page-${index}`;
                const isPageActive = isActivePage(page, index);
                const pageClassName = [
                  styles.postDetailItem,
                  isPageActive ? styles.activeMediaItem : "",
                  isPageActive ? styles.postPageActive : "",
                ]
                  .filter(Boolean)
                  .join(" ");

                return (
                  <div
                    key={pageKey}
                    className={pageClassName}
                    ref={isPageActive ? setActiveItemRef : null}
                  >
                    {useMiniPostHeader ? (
                      renderMiniHeader(page, {
                        pageLabel: `Página ${index + 2}`,
                        showActions: false,
                        entryIndex: index,
                        hideTimestampDivider: true,
                        showReputationRow: false,
                      })
                    ) : (
                      <Post
                        post={page}
                        showTimestamp
                        showRelativeTime={false}
                        showPageCountTag={false}
                        pageTagLabel={`Página ${index + 2}`}
                        onOpenProfile={onOpenProfile}
                        showActions={false}
                        showDivider
                        showTimestampDivider={false}
                        showTone={false}
                        showReputation={false}
                        onMediaSelect={onMediaSelect}
                      />
                    )}
                    {useMiniPostHeader ? renderMiniMediaGrid(page, index) : null}
                  </div>
                );
              })}
            </div>
          ) : null}

          <div className={styles.postDetailComments}>
            {renderConversationHeader()}
            {renderCommentComposer()}
            <PostComments
              {...commentThreadProps}
              threadNotice={threadNotice}
              onDismissThreadNotice={handleThreadNoticeDismiss}
              onThreadNoticeVisuals={handleThreadNoticeVisuals}
            />
          </div>
        </div>
      </div>
      <ReplyModal
        isOpen={isReplyModalOpen}
        onClose={handleCloseReplyModal}
        onSubmit={handleReplySubmit}
        onOpenProfile={onOpenProfile}
        post={currentPost}
        showComposerAttachments={showComposerAttachments}
        stanceOptions={resolvedStanceOptions}
        stanceValue={commentStanceValue}
        onStanceChange={onCommentStanceChange}
        onAddStance={onAddCommentStance}
      />
    </div>
  );

}

export default PostDetailPanel;
