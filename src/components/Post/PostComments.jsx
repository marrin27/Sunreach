import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import { TabsNav } from "../TabsNav";
import IconButton from "../IconButton";
import TagChip from "../TagChip";

import styles from "./Post.module.css";
import { formatNumber, formatRelativeTime } from "../../shared/utils/date";

const CURRENT_USER_INITIALS = "TU";
const CURRENT_USER_DISPLAY_NAME = "Redacción 24/7";
const CURRENT_USER_HANDLE = "@tu_redaccion";
// Imagen de referencia para la redacción actualmente autenticada.
const CURRENT_USER_AVATAR_URL =
  "https://images.unsplash.com/photo-1521737604893-d14cc237f11d?auto=format&fit=crop&w=200&q=80";

// Juego de pestañas utilizado para alternar rápidamente entre los comentarios
// más recientes y los destacados sin acoplar la lógica a un componente externo.
const COMMENT_ORDER_TABS = [
  { id: "top", label: "Top" },
  { id: "recientes", label: "Recientes" },
];

/* ---------- utilidades ---------- */
function assignRef(node, forwardedRef) {
  if (!forwardedRef) return;
  if (typeof forwardedRef === "function") forwardedRef(node);
  else forwardedRef.current = node;
}

function combineClassNames(...classes) {
  return classes.filter(Boolean).join(" ");
}

function resolveAvatarInitials(initials, displayName, handle) {
  if (typeof initials === "string" && initials.trim()) {
    return initials.trim().slice(0, 2).toUpperCase();
  }

  const baseLabel = displayName?.trim() || handle?.replace(/^@/, "")?.trim();
  if (!baseLabel) {
    return "??";
  }

  return baseLabel
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();
}

function CommentAvatar({
  avatarUrl,
  initials,
  displayName,
  handle,
  className = "",
}) {
  const resolvedInitials = resolveAvatarInitials(initials, displayName, handle);
  const effectiveAvatarUrl =
    avatarUrl || buildAvatarPlaceholder(handle, resolvedInitials);

  if (effectiveAvatarUrl) {
    return (
      <img
        src={effectiveAvatarUrl}
        alt={`Avatar de ${displayName ?? handle ?? "la cuenta"}`}
        className={combineClassNames(styles.commentAvatarImage, className)}
        loading="lazy"
      />
    );
  }

  return (
    <span
      className={combineClassNames(styles.commentAvatarInitials, className)}
      aria-hidden="true"
    >
      {resolvedInitials}
    </span>
  );
}

// Genera un avatar determinista para los comentarios cuando no hay imagen real.
function buildAvatarPlaceholder(handle, initials) {
  if (!handle && !initials) {
    return null;
  }

  const baseHandle =
    typeof handle === "string" && handle.trim()
      ? handle.replace(/^@/, "").trim().toLowerCase()
      : "perfil";
  const safeInitials = initials ? initials.slice(0, 2).toUpperCase() : "";
  return `https://avatar.vercel.sh/${encodeURIComponent(baseHandle)}.svg?text=${encodeURIComponent(
    safeInitials
  )}`;
}

function buildReactionState(comments = []) {
  return comments.reduce((acc, c) => {
    acc[c.id] = {
      likes: c.likes ?? 0,
      dislikes: c.dislikes ?? 0,
      liked: false,
      disliked: false,
    };
    return acc;
  }, {});
}

function buildReplyCollection(comment, authoredReplies) {
  const baseReplies = (comment.replies ?? []).map((r) => ({
    ...r,
    relativeTime: r.time ?? formatRelativeTime(r.postedAt),
  }));

  const userReplies = (authoredReplies ?? []).map((r) => ({
    ...r,
    relativeTime: formatRelativeTime(r.postedAt),
  }));

  return [...baseReplies, ...userReplies];
}

function formatMention(handle, displayName) {
  const h = handle?.trim();
  if (h) return h.startsWith("@") ? h : `@${h}`;

  const n = displayName?.trim();
  return n ? `@${n}` : "";
}

/* ---------- componentes reutilizables ---------- */
function CommentActionButton({
  isActive = false,
  onClick,
  onKeyDown,
  icon,
  activeIcon,
  label,
  title,
  count,
  showCount = true,
  className = "",
}) {
  return (
    <button
      type="button"
      className={combineClassNames(
        styles.commentActionButton,
        className,
        isActive ? styles.commentActionButtonActive : ""
      )}
      aria-label={label}
      aria-pressed={isActive}
      title={title ?? (!showCount ? label : undefined)}
      onClick={onClick}
      onKeyDown={onKeyDown}
    >
      <i
        className={`${isActive ? activeIcon : icon} ${styles.commentActionIcon}`}
        aria-hidden="true"
      ></i>
      {showCount && typeof count === "number" ? (
        <span>{formatNumber(count)}</span>
      ) : null}
    </button>
  );
}

function ReactionButtons({ reaction, onLike, onDislike }) {
  return (
    <>
      <CommentActionButton
        isActive={reaction.liked}
        icon="fa-regular fa-thumbs-up"
        activeIcon="fa-solid fa-thumbs-up"
        label={`Me gusta (${formatNumber(reaction.likes)})`}
        count={reaction.likes}
        onClick={onLike}
      />
      <CommentActionButton
        isActive={reaction.disliked}
        icon="fa-regular fa-thumbs-down"
        activeIcon="fa-solid fa-thumbs-down"
        label={`No me gusta (${formatNumber(reaction.dislikes)})`}
        count={reaction.dislikes}
        onClick={onDislike}
      />
    </>
  );
}

function CommentComposerForm({
  formRef,
  className,
  textareaRef,
  value,
  placeholder,
  ariaLabel,
  onChange,
  onSubmit,
  submitLabel,
  isSubmitDisabled,
  children,
  footerContent,
  footerActions,
}) {
  const [isFocused, setIsFocused] = useState(false);

  return (
    <form
      ref={formRef}
      className={combineClassNames(
        styles.commentComposer,
        isFocused ? styles.commentComposerFocused : "",
        className
      )}
      onSubmit={onSubmit}
    >
      <div className={styles.commentComposerBody}>
        <span
          className={`${styles.commentComposerAvatar} ${styles.commentAvatar} rounded-circle`}
          aria-hidden="true"
        >
          <CommentAvatar
            avatarUrl={CURRENT_USER_AVATAR_URL}
            initials={CURRENT_USER_INITIALS}
            displayName={CURRENT_USER_DISPLAY_NAME}
            handle={CURRENT_USER_HANDLE}
          />
        </span>
        <div className={styles.commentComposerFields}>
        <label className={styles.commentComposerField}>
          <textarea
            ref={(node) => assignRef(node, textareaRef)}
            className={styles.commentComposerTextarea}
            placeholder={placeholder}
            value={value}
            onChange={onChange}
            aria-label={ariaLabel ?? placeholder}
            rows={1}
            onFocus={() => setIsFocused(true)}
            onBlur={() => setIsFocused(false)}
          ></textarea>
        </label>
      </div>
      </div>
      <div className={styles.commentComposerFooter}>
        <div className={styles.commentComposerMeta}>{footerContent}</div>
        <div className={styles.commentComposerActions}>
          {footerActions}
          <button
            type="submit"
            className={styles.commentSubmit}
            disabled={isSubmitDisabled}
          >
            {submitLabel}
          </button>
        </div>
      </div>
    </form>
  );
}

/* ---------- componente principal ---------- */
export default function PostComments({
  post,
  comments = [],
  composerRef,
  onVisibilityChange,
  initialConversationMode = "comentarios",
  conversationMode,
  onConversationModeChange,
  commentOrder = "recientes",
  onCommentOrderChange,
  selectedCommentId,
  onSelectComment,
  activeReplyTarget,
  onSelectReplyTarget,
  discussionIntent = "aclarar",
  onDiscussionIntentChange,
  discussionAttachments = { media: [], links: [] },
  onDiscussionAttachmentsChange,
  discussionError,
  onDiscussionErrorChange,
  drafts = {},
  onDraftsChange,
  filteredComments: filteredCommentsProp,
  orderedComments: orderedCommentsProp,
  value = "",
  onValueChange,
  onSubmit,
  isSubmitting: isComposerSubmitting = false,
  onOpenProfile,
  initialCommentId,
}) {
  const [commentReactions, setCommentReactions] = useState(() =>
    buildReactionState(comments)
  );
  const [replyReactions, setReplyReactions] = useState({});
  const [userSubcomments, setUserSubcomments] = useState({});
  const [isAddingDiscussionLink, setIsAddingDiscussionLink] = useState(false);
  const [discussionLinkValue, setDiscussionLinkValue] = useState("");
  const composerContainerRef = useRef(null);
  const discussionFileInputRef = useRef(null);
  const threadComposerRef = useRef(null);
  const threadComposerContainerRef = useRef(null);
  const threadComposerObserverRef = useRef(null);
  const [isThreadComposerVisible, setThreadComposerVisible] = useState(true);

  const controlledConversationMode = useMemo(
    () =>
      conversationMode
        ? conversationMode
        : initialConversationMode === "discursion"
          ? "discursion"
          : "comentarios",
    [conversationMode, initialConversationMode]
  );
  const isDiscussionMode = controlledConversationMode === "discursion";
  const discussionMediaItems = discussionAttachments?.media ?? [];
  const discussionLinkItems = discussionAttachments?.links ?? [];
  const hasDiscussionEvidence = useMemo(
    () => discussionMediaItems.length > 0 || discussionLinkItems.length > 0,
    [discussionLinkItems, discussionMediaItems]
  );
  const [localDiscussionError, setLocalDiscussionError] = useState(false);
  const resolvedDiscussionError =
    typeof discussionError === "boolean" ? discussionError : localDiscussionError;

  const updateDiscussionError = useCallback(
    (nextValue) => {
      if (typeof onDiscussionErrorChange === "function") {
        onDiscussionErrorChange(nextValue);
      }

      if (typeof discussionError !== "boolean") {
        setLocalDiscussionError(nextValue);
      }
    },
    [discussionError, onDiscussionErrorChange]
  );

  const emitProfileOpen = useCallback(
    (profile) => {
      if (typeof onOpenProfile === "function" && profile) {
        onOpenProfile(profile);
      }
    },
    [onOpenProfile]
  );

  const commentValue = typeof value === "string" ? value : "";

  const filteredComments = useMemo(() => {
    if (Array.isArray(filteredCommentsProp)) {
      return filteredCommentsProp;
    }

    if (isDiscussionMode) {
      return comments.filter((comment) => comment.mode === "discursion");
    }

    return comments.filter((comment) => comment.mode !== "discursion");
  }, [comments, filteredCommentsProp, isDiscussionMode]);

  useEffect(() => {
    if (isDiscussionMode) {
      if (selectedCommentId && typeof onSelectComment === "function") {
        onSelectComment(null);
      }

      if (activeReplyTarget && typeof onSelectReplyTarget === "function") {
        onSelectReplyTarget(null);
      }
    }
  }, [activeReplyTarget, isDiscussionMode, onSelectComment, onSelectReplyTarget, selectedCommentId]);

  // Genera una copia ordenada de los comentarios respetando la pestaña elegida
  // para evitar mutar el array que reciben otros componentes.
  const orderedComments = useMemo(() => {
    if (Array.isArray(orderedCommentsProp)) {
      return orderedCommentsProp;
    }

    const base = [...filteredComments];

    if (commentOrder === "top") {
      return base.sort((a, b) => {
        const aScore = (a.likes ?? 0) - (a.dislikes ?? 0);
        const bScore = (b.likes ?? 0) - (b.dislikes ?? 0);
        if (bScore !== aScore) return bScore - aScore;

        const aReplies = a.replies?.length ?? 0;
        const bReplies = b.replies?.length ?? 0;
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
  }, [commentOrder, filteredComments, orderedCommentsProp]);

  const selectedComment = useMemo(
    () => comments.find((c) => c.id === selectedCommentId) ?? null,
    [comments, selectedCommentId]
  );

  /* estados iniciales de reacciones para comentarios y respuestas */
  useEffect(() => {
    setCommentReactions(buildReactionState(comments));
  }, [comments]);

  useEffect(() => {
    if (!initialCommentId) {
      return;
    }

    if (selectedCommentId === initialCommentId) {
      return;
    }

    const exists = comments.some((comment) => comment.id === initialCommentId);
    if (exists && typeof onSelectComment === "function") {
      onSelectComment(initialCommentId);
    }
  }, [comments, initialCommentId, onSelectComment, selectedCommentId]);

  useEffect(() => {
    setReplyReactions((prev) => {
      const next = {};
      comments.forEach((c) => {
        (c.replies ?? []).forEach((r) => {
          const key = `${c.id}:${r.id}`;
          const ex = prev[key];
          next[key] = ex
            ? ex
            : { likes: r.likes ?? 0, dislikes: r.dislikes ?? 0, liked: false, disliked: false };
        });
      });
      return next;
    });
  }, [comments]);

  useEffect(() => {
    setReplyReactions((prev) => {
      const next = { ...prev };
      Object.entries(userSubcomments).forEach(([commentId, replies]) => {
        replies.forEach((r) => {
          const key = `${commentId}:${r.id}`;
          if (!next[key]) {
            next[key] = { likes: r.likes ?? 0, dislikes: r.dislikes ?? 0, liked: false, disliked: false };
          }
        });
      });
      return next;
    });
  }, [userSubcomments]);

  useEffect(() => {
    if (hasDiscussionEvidence) {
      updateDiscussionError(false);
    }
  }, [hasDiscussionEvidence, updateDiscussionError]);

  /* observador de visibilidad del composer */
  useEffect(() => {
    if (!composerContainerRef.current || typeof onVisibilityChange !== "function") return;
    const observer = new IntersectionObserver(
      (entries) => {
        const [entry] = entries;
        onVisibilityChange(entry?.isIntersecting ?? false);
      },
      { threshold: 0.3 }
    );
    observer.observe(composerContainerRef.current);
    return () => observer.disconnect();
  }, [onVisibilityChange]);

  useEffect(() => () => threadComposerObserverRef.current?.disconnect(), []);

  /* cerrar hilo si el comentario desaparece por cambios */
  useEffect(() => {
    if (selectedCommentId && !selectedComment && typeof onSelectComment === "function")
      onSelectComment(null);
  }, [onSelectComment, selectedComment, selectedCommentId]);

  useEffect(() => {
    if (!selectedCommentId) return;
    threadComposerRef.current?.focus();
  }, [selectedCommentId, activeReplyTarget]);

  /* handlers comunes */
  const handleChange = (e) => {
    const nextValue = e.target.value;
    if (typeof onValueChange === "function") onValueChange(nextValue);
  };

  const toggleConversationMode = () => {
    const nextMode = isDiscussionMode ? "comentarios" : "discursion";
    if (typeof onConversationModeChange === "function") {
      onConversationModeChange(nextMode);
    }
    updateDiscussionError(false);
  };

  const ensureDraftHasMention = (draft = "", mention = "") => {
    if (!mention) {
      return draft;
    }

    const trimmedDraft = draft.trimStart();
    if (
      trimmedDraft.startsWith(mention) ||
      trimmedDraft.startsWith(`${mention} `)
    ) {
      return draft;
    }

    const existingContent = draft.trim() ? ` ${draft.trim()}` : " ";
    return `${mention}${existingContent}`;
  };

  const handleDiscussionAddMediaClick = () => {
    discussionFileInputRef.current?.click();
  };

  const handleDiscussionFilesSelected = (event) => {
    const files = Array.from(event.target.files || []);
    if (!files.length) return;

    const remainingSlots = Math.max(4 - discussionMediaItems.length, 0);
    if (remainingSlots <= 0) return;

    const selectedItems = files.slice(0, remainingSlots).map((file, index) => {
      const previewUrl = URL.createObjectURL(file);
      const isVideo = file.type?.startsWith("video");
      return {
        id: `discussion-media-${Date.now()}-${index}`,
        url: previewUrl,
        previewUrl,
        type: isVideo ? "video" : "image",
        name: file.name,
      };
    });

    if (typeof onDiscussionAttachmentsChange === "function") {
      onDiscussionAttachmentsChange({
        media: [...discussionMediaItems, ...selectedItems],
        links: discussionLinkItems,
      });
    }
    updateDiscussionError(false);
    event.target.value = "";
  };

  const handleToggleDiscussionLinkInput = () => {
    setIsAddingDiscussionLink((previous) => !previous);
    setDiscussionLinkValue("");
    updateDiscussionError(false);
  };

  const handleDiscussionLinkValueChange = (event) => {
    setDiscussionLinkValue(event.target.value);
  };

  const handleAddDiscussionLink = () => {
    if (!discussionLinkValue.trim()) return;

    if (typeof onDiscussionAttachmentsChange === "function") {
      const nextLink = {
        id: `discussion-link-${Date.now()}-${discussionLinkItems.length}`,
        url: discussionLinkValue.trim(),
        label: discussionLinkValue.trim(),
      };

      onDiscussionAttachmentsChange({
        media: discussionMediaItems,
        links: [...discussionLinkItems, nextLink],
      });
    }
    setDiscussionLinkValue("");
    setIsAddingDiscussionLink(false);
    updateDiscussionError(false);
  };

  const handleRemoveDiscussionAttachment = (type, id) => {
    if (type === "media") {
      if (typeof onDiscussionAttachmentsChange === "function") {
        onDiscussionAttachmentsChange({
          media: discussionMediaItems.filter((item) => item.id !== id),
          links: discussionLinkItems,
        });
      }
      return;
    }

    if (typeof onDiscussionAttachmentsChange === "function") {
      onDiscussionAttachmentsChange({
        media: discussionMediaItems,
        links: discussionLinkItems.filter((item) => item.id !== id),
      });
    }
  };


  const handleComposerSubmit = (event) => {
    event.preventDefault();

    if (isComposerSubmitting || !commentValue.trim()) {
      return;
    }

    if (isDiscussionMode && !hasDiscussionEvidence) {
      updateDiscussionError(true);
      return;
    }

    const payload = {
      text: commentValue.trim(),
      mode: controlledConversationMode,
      intent: isDiscussionMode ? discussionIntent : undefined,
      attachments: isDiscussionMode
        ? {
            media: discussionMediaItems.map((item) => ({
              id: item.id,
              url: item.url,
              type: item.type,
            })),
            links: discussionLinkItems.map((item) => ({
              id: item.id,
              url: item.url,
              label: item.label,
            })),
          }
        : undefined,
    };

    if (typeof onSubmit === "function") {
      onSubmit(payload, post);
    }

    if (typeof onValueChange === "function") {
      onValueChange("");
    }

    if (isDiscussionMode) {
      if (typeof onDiscussionIntentChange === "function") {
        onDiscussionIntentChange("aclarar");
      }
      if (typeof onDiscussionAttachmentsChange === "function") {
        onDiscussionAttachmentsChange({ media: [], links: [] });
      }
      setIsAddingDiscussionLink(false);
      setDiscussionLinkValue("");
      updateDiscussionError(false);
    }
  };

  const handleReaction = (commentId, type) => {
    setCommentReactions((prev) => {
      const current = prev[commentId];
      if (!current) return prev;
      const next = { ...prev };
      if (type === "likes") {
        const liked = !current.liked;
        const disliked = liked && current.disliked ? false : current.disliked;
        next[commentId] = {
          ...current,
          liked,
          likes: Math.max(current.likes + (liked ? 1 : -1), 0),
          disliked,
          dislikes: disliked ? Math.max(current.dislikes - 1, 0) : current.dislikes,
        };
        return next;
      }
      if (type === "dislikes") {
        const disliked = !current.disliked;
        const liked = disliked && current.liked ? false : current.liked;
        next[commentId] = {
          ...current,
          disliked,
          dislikes: Math.max(current.dislikes + (disliked ? 1 : -1), 0),
          liked,
          likes: liked ? Math.max(current.likes - 1, 0) : current.likes,
        };
        return next;
      }
      return prev;
    });
  };

  const handleReplyReaction = (commentId, replyId, type) => {
    const key = `${commentId}:${replyId}`;
    setReplyReactions((prev) => {
      const current = prev[key];
      if (!current) return prev;
      const next = { ...prev };
      if (type === "likes") {
        const liked = !current.liked;
        const disliked = liked && current.disliked ? false : current.disliked;
        next[key] = {
          ...current,
          liked,
          likes: Math.max(current.likes + (liked ? 1 : -1), 0),
          disliked,
          dislikes: disliked ? Math.max(current.dislikes - 1, 0) : current.dislikes,
        };
        return next;
      }
      if (type === "dislikes") {
        const disliked = !current.disliked;
        const liked = disliked && current.liked ? false : current.liked;
        next[key] = {
          ...current,
          disliked,
          dislikes: Math.max(current.dislikes + (disliked ? 1 : -1), 0),
          liked,
          likes: liked ? Math.max(current.likes - 1, 0) : current.likes,
        };
        return next;
      }
      return prev;
    });
  };

  const handleCommentSelect = (commentId) => {
    if (isDiscussionMode) {
      return;
    }

    const comment = comments.find((x) => x.id === commentId) ?? null;
    if (typeof onSelectComment === "function") onSelectComment(commentId);
    if (typeof onSelectReplyTarget === "function")
      onSelectReplyTarget(
        comment
          ? { commentId, replyId: null, displayName: comment.displayName, handle: comment.handle }
          : null
      );

    // Si veníamos de responder a alguien concreto, quitar esa mención al pasar a responder al comentario raíz
    if (
      comment &&
      activeReplyTarget &&
      activeReplyTarget.commentId === commentId &&
      activeReplyTarget.replyId &&
      typeof onDraftsChange === "function"
    ) {
      const existingDraft = drafts[commentId] ?? "";
      const mentionToRemove = formatMention(activeReplyTarget.handle, activeReplyTarget.displayName);
      const trimmedStart = existingDraft.trimStart();
      let cleaned = existingDraft;
      if (trimmedStart === mentionToRemove) cleaned = "";
      else if (trimmedStart.startsWith(`${mentionToRemove} `))
        cleaned = trimmedStart.slice(mentionToRemove.length).trimStart();

      onDraftsChange({ ...drafts, [commentId]: cleaned });
    }
  };

  const handleCommentKeyDown = (e, commentId) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      handleCommentSelect(commentId);
    }
  };

  const handleThreadClose = () => {
    if (typeof onSelectComment === "function") onSelectComment(null);
    if (typeof onSelectReplyTarget === "function") onSelectReplyTarget(null);
  };

  // Mantiene una referencia estable al nodo del compositor de respuestas para
  // reconectar el observador sin provocar ciclos de renderizado infinitos.
  const handleThreadComposerFormRef = useCallback((node) => {
    if (threadComposerContainerRef.current === node) {
      return;
    }

    threadComposerObserverRef.current?.disconnect();
    threadComposerContainerRef.current = node;

    if (!node) {
      threadComposerObserverRef.current = null;
      setThreadComposerVisible(true);
      return;
    }

    const observer = new IntersectionObserver((entries) => {
      const [entry] = entries;
      setThreadComposerVisible(entry?.isIntersecting ?? false);
    }, { threshold: 0.35 });

    observer.observe(node);
    threadComposerObserverRef.current = observer;
  }, []);

  const handleThreadReplyShortcut = () => {
    if (!threadComposerContainerRef.current) {
      return;
    }

    threadComposerContainerRef.current.scrollIntoView({ behavior: "smooth", block: "center" });

    requestAnimationFrame(() => {
      threadComposerRef.current?.focus({ preventScroll: true });
    });
  };

  const handleSubcommentChange = (commentId, nextValue) => {
    if (typeof onDraftsChange === "function") {
      onDraftsChange({ ...drafts, [commentId]: nextValue });
    }
  };

  /* ←——— FIX: sustituir mención en lugar de acumular ———→ */
  const handleReplyTargetSelect = (commentId, reply) => {
    const mention = formatMention(reply.handle, reply.displayName);

    if (typeof onSelectReplyTarget === "function") {
      onSelectReplyTarget({
        commentId,
        replyId: reply.id,
        displayName: reply.displayName,
        handle: reply.handle,
      });
    }

    if (typeof onDraftsChange === "function") {
      const currentDraft = drafts[commentId] ?? "";

      // Elimina una mención inicial previa (p.ej. "@ec_publica ") antes de añadir la nueva
      const cleanedDraft = currentDraft.replace(/^@\S+\s*/, "");

      // Si no quedaba texto, deja solo la @ nueva + espacio
      if (!cleanedDraft.trim()) {
        onDraftsChange({ ...drafts, [commentId]: mention ? `${mention} ` : "" });
        return;
      }

      // Si había texto, anteponer solo la nueva mención
      onDraftsChange({ ...drafts, [commentId]: `${mention} ${cleanedDraft.trim()}` });
    }
  };

  const handleSubcommentSubmit = (e, commentId) => {
    e.preventDefault();
    const draft = (drafts[commentId] ?? "").trim();
    if (!draft) return;

    const replyTarget =
      activeReplyTarget && activeReplyTarget.commentId === commentId ? activeReplyTarget : null;

    const mention = replyTarget?.replyId
      ? formatMention(replyTarget.handle, replyTarget.displayName)
      : null;
    const textWithMention = mention ? ensureDraftHasMention(draft, mention) : draft;

    const newReply = {
      id: `${commentId}-reply-${Date.now()}`,
      displayName: CURRENT_USER_DISPLAY_NAME,
      handle: CURRENT_USER_HANDLE,
      initials: CURRENT_USER_INITIALS,
      text: textWithMention,
      postedAt: new Date().toISOString(),
      inReplyTo: replyTarget?.replyId ?? null,
    };

    setUserSubcomments((prev) => ({
      ...prev,
      [commentId]: [...(prev[commentId] ?? []), newReply],
    }));

    if (typeof onDraftsChange === "function") {
      onDraftsChange({ ...drafts, [commentId]: "" });
    }

    if (replyTarget?.replyId && typeof onSelectReplyTarget === "function") {
      onSelectReplyTarget({
        commentId,
        replyId: null,
        displayName: selectedComment?.displayName ?? "",
        handle: selectedComment?.handle ?? "",
      });
    }
  };

  /* ---------- UI helpers (reutilizan los mismos componentes) ---------- */
  const renderCommentActions = (comment, reaction, isThreadActive) => {
    const authored = userSubcomments[comment.id] ?? [];
    const totalReplies = (comment.replies?.length ?? 0) + authored.length;

    return (
      <div className={styles.commentActions}>
        {!isDiscussionMode ? (
          <CommentActionButton
            isActive={isThreadActive}
            icon="fa-regular fa-comment-dots"
            activeIcon="fa-solid fa-comment-dots"
            label={`Respuestas (${formatNumber(totalReplies)})`}
            title={`Respuestas (${formatNumber(totalReplies)})`}
            count={totalReplies}
            onClick={(e) => {
              e.stopPropagation();
              handleCommentSelect(comment.id);
            }}
            onKeyDown={(e) => e.stopPropagation()}
          />
        ) : null}
        <ReactionButtons
          reaction={reaction}
          onLike={(e) => {
            e.stopPropagation();
            handleReaction(comment.id, "likes");
          }}
          onDislike={(e) => {
            e.stopPropagation();
            handleReaction(comment.id, "dislikes");
          }}
        />
      </div>
    );
  };

  const renderReplyActions = (commentId, reply, reaction) => {
    const isActive =
      activeReplyTarget?.commentId === commentId && activeReplyTarget?.replyId === reply.id;

    return (
      <div className={styles.commentActions}>
        <CommentActionButton
          isActive={isActive}
          className={styles.commentActionButtonIconOnly}
          icon="fa-regular fa-comment-dots"
          activeIcon="fa-solid fa-comment-dots"
          label={`Responder a ${reply.displayName}`}
          title={`Responder a ${reply.displayName}`}
          showCount={false}
          onClick={() => {
            if (isActive) handleCommentSelect(commentId);
            else handleReplyTargetSelect(commentId, reply);
          }}
        />
        <ReactionButtons
          reaction={reaction}
          onLike={(e) => {
            e.stopPropagation();
            handleReplyReaction(commentId, reply.id, "likes");
          }}
          onDislike={(e) => {
            e.stopPropagation();
            handleReplyReaction(commentId, reply.id, "dislikes");
          }}
        />
      </div>
    );
  };

  const renderEvidenceAttachments = (comment) => {
    const mediaItems = comment?.attachments?.media ?? [];
    const isDiscussion = comment?.mode === "discursion";

    if (!mediaItems.length) {
      return null;
    }

    return (
      <div className={styles.commentEvidence}>
        <div
          className={`${styles.commentEvidenceMedia} ${
            mediaItems.length > 1 ? styles.commentEvidenceMediaGrid : ""
          }`.trim()}
          data-count={mediaItems.length}
        >
          {mediaItems.map((item) => (
            <figure key={item.id ?? item.url} className={styles.commentEvidenceMediaItem}>
              {item.type === "video" ? (
                <video
                  src={item.url}
                  className={styles.commentEvidenceVisual}
                  controls
                  playsInline
                  muted
                ></video>
              ) : (
                <img
                  src={item.url}
                  alt={item.alt ?? "Adjunto multimedia"}
                  className={styles.commentEvidenceVisual}
                  loading="lazy"
                />
              )}
              {isDiscussion ? null : item.alt ? (
                <figcaption className={styles.commentEvidenceCaption}>{item.alt}</figcaption>
              ) : null}
            </figure>
          ))}
        </div>
      </div>
    );
  };

  /* ---------- render ---------- */
  const renderCommentList = () => {
    const emptyMessage = isDiscussionMode
      ? "Aún no hay discursiones"
      : "Sé el primero en comentar";

    return (
      <>
      <CommentComposerForm
        formRef={composerContainerRef}
        textareaRef={composerRef}
        value={commentValue}
        placeholder={
          isDiscussionMode
            ? "Comparte una discursión con pruebas visibles..."
            : "Escribe un comentario público..."
        }
        ariaLabel={
          isDiscussionMode
            ? "Añade una discursión con evidencias"
            : "Escribe un comentario público"
        }
        onChange={handleChange}
        onSubmit={handleComposerSubmit}
        submitLabel={
          isDiscussionMode
            ? "Publicar revisión"
            : isComposerSubmitting
              ? "Comentando..."
              : "Comentar"
        }
        isSubmitDisabled={
          !commentValue.trim() ||
          isComposerSubmitting ||
          (isDiscussionMode && !hasDiscussionEvidence)
        }
        footerContent={
          isDiscussionMode ? (
            <>
              <div className={styles.discussionFooterRow}>
                <div className={styles.discussionToolbar}>
                 <button
                  type="button"
                  className={`${styles.composerActionButton} ${styles.composerActionButtonRequired}`}
                  onClick={handleDiscussionAddMediaClick}
                  title="Añadir imagen o vídeo"
                  aria-label="Añadir imagen o vídeo"
              >
                  <i className="fa-regular fa-image" aria-hidden="true"></i>
              </button>

              <input
                  ref={discussionFileInputRef}
                  type="file"
                  accept="image/*,video/*"
                  multiple
                  className={styles.hiddenInput}
                  onChange={handleDiscussionFilesSelected}
                  tabIndex={-1}
              />

              <button
                  type="button"
                  className={`${styles.composerActionButton} ${styles.composerActionButtonRequired}`}
                  onClick={handleToggleDiscussionLinkInput}
                  title="Añadir enlace"
                  aria-label="Añadir enlace"
                  aria-pressed={isAddingDiscussionLink}
              >
                  <i className="fa-solid fa-link" aria-hidden="true"></i>
              </button>
                </div>

                <div className={styles.discussionToggleGroup}>
                  <div
                    className={styles.discussionIntentSwitch}
                    role="group"
                    aria-label="Elegir tipo de discursión"
                  >
                    {[
                      { id: "aclarar", label: "Aclarar", icon: "fa-regular fa-lightbulb" },
                      { id: "refutar", label: "Refutar", icon: "fa-regular fa-circle-xmark" },
                    ].map((option) => (
                      <button
                        key={option.id}
                        type="button"
                        className={`${styles.discussionSwitchButton} ${
                          discussionIntent === option.id ? styles.discussionSwitchButtonActive : ""
                        }`.trim()}
                        onClick={() =>
                          typeof onDiscussionIntentChange === "function"
                            ? onDiscussionIntentChange(option.id)
                            : null
                        }
                        aria-pressed={discussionIntent === option.id}
                      >
                        <i className={option.icon} aria-hidden="true"></i>
                        <span className={styles.discussionSwitchLabel}>{option.label}</span>
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className={styles.discussionFields}>
                {isAddingDiscussionLink ? (
                  <div className={styles.discussionLinkInputRow}>
                    <input
                      type="url"
                      value={discussionLinkValue}
                      onChange={handleDiscussionLinkValueChange}
                      placeholder="Pega un enlace comprobable"
                      aria-label="Introduce un enlace de referencia"
                    />
                    <div className={styles.discussionLinkActions}>
                      <button
                        type="button"
                        className={styles.discussionLinkCancel}
                        onClick={handleToggleDiscussionLinkInput}
                      >
                        Cancelar
                      </button>
                      <button
                        type="button"
                        className={styles.discussionLinkConfirm}
                        onClick={handleAddDiscussionLink}
                        disabled={!discussionLinkValue.trim()}
                      >
                        Añadir
                      </button>
                    </div>
                  </div>
                ) : null}

                {discussionMediaItems.length ? (
                  <div
                    className={styles.discussionMediaGrid}
                    data-count={discussionMediaItems.length}
                  >
                    {discussionMediaItems.map((item) => (
                      <figure
                        key={item.id}
                        className={styles.discussionMediaItem}
                        aria-label={item.name ?? "Adjunto"}
                      >
                        {item.type === "video" ? (
                          <video
                            src={item.previewUrl || item.url}
                            className={styles.discussionMedia}
                            controls
                            playsInline
                          ></video>
                        ) : (
                          <img
                            src={item.previewUrl || item.url}
                            alt={item.name ?? "Adjunto"}
                            className={styles.discussionMedia}
                            loading="lazy"
                          />
                        )}
                        <button
                          type="button"
                          className={styles.discussionRemoveAttachment}
                          onClick={() =>
                            handleRemoveDiscussionAttachment("media", item.id)
                          }
                          aria-label={`Eliminar ${
                            item.type === "video" ? "video" : "imagen"
                          } adjunta`}
                        >
                          <i className="fa-solid fa-xmark" aria-hidden="true"></i>
                        </button>
                      </figure>
                    ))}
                  </div>
                ) : null}

                {discussionLinkItems.length ? (
                  <ul className={styles.discussionLinkList}>
                    {discussionLinkItems.map((item) => (
                      <li key={item.id} className={styles.discussionLinkItem}>
                        <i
                          className={`fa-solid fa-link ${styles.discussionLinkIcon}`}
                          aria-hidden="true"
                        ></i>
                        <a
                          href={item.url}
                          target="_blank"
                          rel="noreferrer"
                        >
                          {item.label ?? item.url}
                        </a>
                        <button
                          type="button"
                          className={styles.discussionRemoveLink}
                          onClick={() =>
                            handleRemoveDiscussionAttachment("link", item.id)
                          }
                          aria-label="Eliminar enlace"
                        >
                          <i className="fa-solid fa-xmark" aria-hidden="true"></i>
                        </button>
                      </li>
                    ))}
                  </ul>
                ) : null}

                {resolvedDiscussionError ? (
                  <p className={styles.discussionError}>
                    Añade al menos un recurso multimedia o un enlace.
                  </p>
                ) : null}
              </div>
            </>
          ) : null
        }
        footerActions={null}
      />
      <div className={styles.commentListWrapper}>
        {orderedComments.length > 0 ? (
          <ul className={styles.commentList}>
            {orderedComments.map((comment) => {
              const reaction =
                commentReactions[comment.id] ?? {
                  likes: comment.likes ?? 0,
                  dislikes: comment.dislikes ?? 0,
                  liked: false,
                  disliked: false,
                };
              const isThreadActive = selectedCommentId === comment.id;

              return (
                <li
                  key={comment.id}
                  className={styles.commentItem}
                  role="button"
                  tabIndex={0}
                  onClick={() => handleCommentSelect(comment.id)}
                  onKeyDown={(e) => handleCommentKeyDown(e, comment.id)}
                >
                  <button
                    type="button"
                    className={`${styles.commentAvatar} ${styles.commentAvatarButton} rounded-circle`}
                    onClick={(event) => {
                      event.stopPropagation();
                      emitProfileOpen(comment);
                    }}
                    aria-label={`Abrir perfil de ${comment.displayName}`}
                  >
                    <CommentAvatar
                      avatarUrl={comment.avatarUrl}
                      initials={comment.initials}
                      displayName={comment.displayName}
                      handle={comment.handle}
                    />
                  </button>

                  <div className={styles.commentBody}>
                    <div className={styles.commentInteractiveArea}>
                      <div className={styles.commentMeta}>
                        <button
                          type="button"
                          className={styles.commentDisplayNameButton}
                          onClick={(event) => {
                            event.stopPropagation();
                            emitProfileOpen(comment);
                          }}
                          aria-label={`Abrir perfil de ${comment.displayName}`}
                        >
                          <span className={styles.commentDisplayName}>{comment.displayName}</span>
                        </button>
                        {comment.isVerified ? (
                          <i
                            className={`fa-solid fa-circle-check ${styles.commentVerifiedIcon}`}
                            aria-label="Cuenta verificada"
                          ></i>
                        ) : null}
                        <button
                          type="button"
                          className={styles.commentHandleButton}
                          onClick={(event) => {
                            event.stopPropagation();
                            emitProfileOpen(comment);
                          }}
                          aria-label={`Abrir perfil de ${comment.displayName}`}
                        >
                          <span className={styles.commentHandle}>{comment.handle}</span>
                        </button>
                        <span aria-hidden="true">·</span>
                        <span className={styles.commentTime}>{comment.time}</span>
                        {comment.mode === "discursion" ? (
                          <TagChip
                            label={comment.intent === "refutar" ? "Refutación" : "Aclaración"}
                            variant="static"
                            className={`${styles.commentDiscussionTag} ${styles.commentMetaTag}`.trim()}
                          />
                        ) : null}
                      </div>

                      <p className={styles.commentText}>{comment.text}</p>
                      {renderEvidenceAttachments(comment)}
                    </div>

                    {renderCommentActions(comment, reaction, isThreadActive)}
                  </div>
                </li>
              );
            })}

          </ul>
        ) : (
          <p className={styles.commentEmpty}>{emptyMessage}</p>
        )}
      </div>
    </>
    );
  };

  const toggleTooltip = `Pulsa aqui para cambiar al modo ${
    isDiscussionMode ? "comentarios" : "discursión"
  }`;

  if (!selectedComment) {
    return (
      <section
        className={`${styles.commentsSection} ${styles.commentListSection} tw-flex tw-flex-col tw-gap-6`}
        aria-label={isDiscussionMode ? "Discursión de la noticia" : "Comentarios de la noticia"}
      >
        <header className={styles.commentsHeader}>
          <div className={styles.commentTitleGroup}>
            <button
              type="button"
              className={`${styles.commentModeToggle} ${
                isDiscussionMode ? styles.commentModeToggleActive : ""
              }`.trim()}
              onClick={toggleConversationMode}
              aria-pressed={isDiscussionMode}
              aria-label="Alternar entre comentarios y discursiones"
              title={toggleTooltip}
            >
              <span className={styles.commentModeLabel}>
                {isDiscussionMode ? "Discursión" : "Comentarios"}
              </span>
              <i
                className={`fa-solid fa-right-left ${styles.commentModeToggleIcon}`}
                aria-hidden="true"
              ></i>
            </button>
          </div>
          <div className={styles.commentsHeaderActions}>
            <TabsNav
              ariaLabel="Ordenar comentarios"
              className={styles.commentsTabs}
              tabs={COMMENT_ORDER_TABS}
              activeTab={commentOrder}
              onTabChange={(tabId) =>
                typeof onCommentOrderChange === "function"
                  ? onCommentOrderChange(tabId === "top" ? "top" : "recientes")
                  : null
              }
            />
          </div>
        </header>

        {renderCommentList()}
      </section>
    );
  }

  const reaction =
    commentReactions[selectedComment.id] ?? {
      likes: selectedComment.likes ?? 0,
      dislikes: selectedComment.dislikes ?? 0,
      liked: false,
      disliked: false,
    };
  const authoredReplies = userSubcomments[selectedComment.id] ?? [];
  const combinedReplies = buildReplyCollection(selectedComment, authoredReplies);
  const subcommentDraft = drafts[selectedComment.id] ?? "";
  const replyTarget =
    activeReplyTarget && activeReplyTarget.commentId === selectedComment.id
      ? activeReplyTarget
      : null;
  const commentComposerTarget = replyTarget ?? {
    commentId: selectedComment.id,
    replyId: null,
    displayName: selectedComment.displayName,
    handle: selectedComment.handle,
  };

  const renderThreadComposer = (target) => {
    if (!target || target.commentId !== selectedComment.id) return null;

    const placeholder = target.replyId
      ? `Responder a ${target.displayName}`
      : `Responder a ${selectedComment.displayName}`;

    return (
      <CommentComposerForm
        formRef={handleThreadComposerFormRef}
        className={styles.commentThreadComposer}
        textareaRef={threadComposerRef}
        value={subcommentDraft}
        placeholder={placeholder}
        onChange={(e) => handleSubcommentChange(selectedComment.id, e.target.value)}
        onSubmit={(e) => handleSubcommentSubmit(e, selectedComment.id)}
        submitLabel="Responder"
        isSubmitDisabled={!subcommentDraft.trim()}
      />
    );
  };

  return (
    <section
      className={`${styles.commentsSection} ${styles.commentThreadSection}`}
      aria-label="Respuestas del comentario seleccionado"
    >
      <header className={styles.commentThreadHeader}>
        <IconButton
          className={styles.commentThreadBackButton}
          icon="fa-solid fa-arrow-left"
          label="Volver a los comentarios"
          title="Volver a los comentarios"
          onClick={handleThreadClose}
        />
        <h3 className={`${styles.commentsTitle} ${styles.commentThreadTitle}`}>Respuestas</h3>
        {commentComposerTarget && !isThreadComposerVisible ? (
          <button
            type="button"
            className={styles.commentThreadReplyButton}
            onClick={handleThreadReplyShortcut}
          >
            Responder
          </button>
        ) : null}
      </header>

      <article className={styles.commentThreadFocus} aria-label="Comentario seleccionado">
        <button
          type="button"
          className={`${styles.commentAvatar} ${styles.commentAvatarButton} rounded-circle`}
          onClick={(event) => {
            event.stopPropagation();
            emitProfileOpen(selectedComment);
          }}
          aria-label={`Abrir perfil de ${selectedComment.displayName}`}
        >
          <CommentAvatar
            avatarUrl={selectedComment.avatarUrl}
            initials={selectedComment.initials}
            displayName={selectedComment.displayName}
            handle={selectedComment.handle}
          />
        </button>
        <div className={`${styles.commentBody} ${styles.commentThreadFocusBody}`}>
          <div className={styles.commentMeta}>
            <button
              type="button"
              className={styles.commentDisplayNameButton}
              onClick={(event) => {
                event.stopPropagation();
                emitProfileOpen(selectedComment);
              }}
              aria-label={`Abrir perfil de ${selectedComment.displayName}`}
            >
              <span className={styles.commentDisplayName}>{selectedComment.displayName}</span>
            </button>
            {selectedComment.isVerified ? (
              <i
                className={`fa-solid fa-circle-check ${styles.commentVerifiedIcon}`}
                aria-label="Cuenta verificada"
              ></i>
            ) : null}
            <button
              type="button"
              className={styles.commentHandleButton}
              onClick={(event) => {
                event.stopPropagation();
                emitProfileOpen(selectedComment);
              }}
              aria-label={`Abrir perfil de ${selectedComment.displayName}`}
            >
              <span className={styles.commentHandle}>{selectedComment.handle}</span>
            </button>
            <span aria-hidden="true">·</span>
            <span className={styles.commentTime}>{selectedComment.time}</span>
            {selectedComment.mode === "discursion" ? (
              <TagChip
                label={selectedComment.intent === "refutar" ? "Refutación" : "Aclaración"}
                variant="static"
                className={`${styles.commentDiscussionTag} ${styles.commentMetaTag}`.trim()}
              />
            ) : null}
          </div>
          {selectedComment.mode === "discursion" ? (
            <TagChip
              label={selectedComment.intent === "refutar" ? "Refutación" : "Aclaración"}
              variant="static"
              className={styles.commentDiscussionTag}
            />
          ) : null}
          <p className={styles.commentText}>{selectedComment.text}</p>
          {renderEvidenceAttachments(selectedComment)}
          {renderCommentActions(selectedComment, reaction, true)}
          {commentComposerTarget && !commentComposerTarget.replyId ? (
            <div className={styles.commentThreadComposerContainer}>
              {renderThreadComposer(commentComposerTarget)}
            </div>
          ) : null}
        </div>
      </article>

      <div className={styles.commentThreadListWrapper}>
        {combinedReplies.length > 0 ? (
          <ul className={`${styles.commentList} ${styles.commentThreadList}`}>
            {combinedReplies.map((reply) => {
              const key = `${selectedComment.id}:${reply.id}`;
              const replyReaction =
                replyReactions[key] ?? {
                  likes: reply.likes ?? 0,
                  dislikes: reply.dislikes ?? 0,
                  liked: false,
                  disliked: false,
                };

              const handleReplyKeyDown = (event) => {
                if (event.key === "Enter" || event.key === " ") {
                  event.preventDefault();
                  handleReplyTargetSelect(selectedComment.id, reply);
                }
              };

              return (
                <li
                  key={reply.id}
                  className={styles.commentItem}
                  role="button"
                  tabIndex={0}
                  onClick={() => handleReplyTargetSelect(selectedComment.id, reply)}
                  onKeyDown={handleReplyKeyDown}
                >
                  <button
                    type="button"
                    className={`${styles.commentAvatar} ${styles.commentAvatarButton} rounded-circle`}
                    onClick={(event) => {
                      event.stopPropagation();
                      emitProfileOpen(reply);
                    }}
                    aria-label={`Abrir perfil de ${reply.displayName}`}
                  >
                    <CommentAvatar
                      avatarUrl={reply.avatarUrl}
                      initials={reply.initials ?? CURRENT_USER_INITIALS}
                      displayName={reply.displayName}
                      handle={reply.handle}
                    />
                  </button>

                  <div className={styles.commentBody}>
                    <div className={styles.commentMeta}>
                      <button
                        type="button"
                        className={styles.commentDisplayNameButton}
                        onClick={(event) => {
                          event.stopPropagation();
                          emitProfileOpen(reply);
                        }}
                        aria-label={`Abrir perfil de ${reply.displayName}`}
                      >
                        <span className={styles.commentDisplayName}>{reply.displayName}</span>
                      </button>
                      {reply.isVerified ? (
                        <i
                          className={`fa-solid fa-circle-check ${styles.commentVerifiedIcon}`}
                          aria-label="Cuenta verificada"
                        ></i>
                      ) : null}
                      <button
                        type="button"
                        className={styles.commentHandleButton}
                        onClick={(event) => {
                          event.stopPropagation();
                          emitProfileOpen(reply);
                        }}
                        aria-label={`Abrir perfil de ${reply.displayName}`}
                      >
                        <span className={styles.commentHandle}>
                          {reply.handle || formatMention(reply.handle, reply.displayName)}
                        </span>
                      </button>
                      <span aria-hidden="true">·</span>
                      <span className={styles.commentTime}>
                        {reply.relativeTime ?? reply.time}
                      </span>
                    </div>

                    <p className={styles.commentText}>{reply.text}</p>
                    {renderReplyActions(selectedComment.id, reply, replyReaction)}

                    {replyTarget?.replyId === reply.id ? (
                      <div className={styles.commentReplyComposerContainer}>
                        {renderThreadComposer(replyTarget)}
                      </div>
                    ) : null}
                  </div>
                </li>
              );
            })}

          </ul>
        ) : (
          <p className={styles.commentThreadEmpty}>
            Aún no hay respuestas. Sé el primero en participar.
          </p>
        )}
      </div>
    </section>
  );
}
