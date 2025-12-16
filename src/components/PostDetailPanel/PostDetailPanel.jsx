import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { Post } from "../Post";
import IconButton from "../IconButton";
import styles from "./PostDetailPanel.module.css";
import CommentReactionButtons from "../Post/CommentReactionButtons";
import { formatRelativeTime } from "../../shared/utils/date";
import PostComments from "../Post/PostComments/PostComments";
import { TabsNav } from "../TabsNav";

const CURRENT_USER_INITIALS = "TU";
const CURRENT_USER_DISPLAY_NAME = "Redacción 24/7";
const CURRENT_USER_HANDLE = "@tu_redaccion";
const CURRENT_USER_AVATAR_URL =
  "https://images.unsplash.com/photo-1521737604893-d14cc237f11d?auto=format&fit=crop&w=200&q=80";

const COMMENT_ORDER_TABS = [
  { id: "top", label: "Top" },
  { id: "recientes", label: "Recientes" },
];

const DISCUSSION_INTENT_OPTIONS = [
  { id: "aclarar", label: "Aclarar", icon: "fa-regular fa-lightbulb" },
  { id: "refutar", label: "Refutar", icon: "fa-regular fa-circle-xmark" },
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
  onOpenProfile,
}) {
  const containerRef = useRef(null);
  const inlineComposerRef = useRef(null);
  const [currentPost, setCurrentPost] = useState(post ?? null);
  const [inlineCommentValue, setInlineCommentValue] = useState("");
  const [isSubmittingInlineComment, setIsSubmittingInlineComment] = useState(false);
  const [conversationMode, setConversationMode] = useState("comentarios");
  const [commentOrder, setCommentOrder] = useState("recientes");
  const [selectedCommentId, setSelectedCommentId] = useState(null);
  const [activeReplyTarget, setActiveReplyTarget] = useState(null);
  // Estado específico de discusiones
  const [discussionIntent, setDiscussionIntent] = useState("aclarar");
  const [discussionAttachments, setDiscussionAttachments] = useState({ media: [], links: [] });
  const [discussionError, setDiscussionError] = useState(false);
  const [isAddingDiscussionLink, setIsAddingDiscussionLink] = useState(false);
  const [discussionLinkValue, setDiscussionLinkValue] = useState("");
  const [replyDrafts, setReplyDrafts] = useState({});
  const [localReplies, setLocalReplies] = useState({});
  const [commentReactions, setCommentReactions] = useState({});
  const [replyReactions, setReplyReactions] = useState({});

  useLayoutEffect(() => {
    const node = containerRef.current;
    if (!node) return;

    const updateHeaderBounds = () => {
      const rect = node.getBoundingClientRect();
      node.style.setProperty("--post-detail-header-left", `${rect.left}px`);
      node.style.setProperty("--post-detail-header-width", `${rect.width}px`);
    };

    updateHeaderBounds();
    window.addEventListener("resize", updateHeaderBounds);
    return () => {
      window.removeEventListener("resize", updateHeaderBounds);
    };
  }, []);

  useEffect(() => {
    setCurrentPost(post ?? null);
    setInlineCommentValue("");
    setConversationMode("comentarios");
    setIsSubmittingInlineComment(false);
    setCommentOrder("recientes");
    setSelectedCommentId(null);
    setActiveReplyTarget(null);

    // reset discusión
    setDiscussionIntent("aclarar");
    setDiscussionAttachments({ media: [], links: [] });
    setDiscussionError(false);
    setIsAddingDiscussionLink(false);
    setDiscussionLinkValue("");
    setReplyDrafts({});
    setLocalReplies({});
    setCommentReactions({});
    setReplyReactions({});
  }, [post]);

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
      setActiveReplyTarget(null);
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
    setActiveReplyTarget(target);

    if (target?.commentId) {
      const currentValue = replyDrafts[target.commentId]?.value ?? "";
      updateReplyDraftForTarget(target.commentId, currentValue, target);
    }
  };

  const handleCommentSelect = (commentId) => {
    if (!commentId) {
      setSelectedCommentId(null);
      setActiveReplyTarget(null);
      return;
    }

    if (conversationMode === "discursion") {
      return;
    }

    const targetComment = (currentPost?.comments ?? []).find((comment) => comment.id === commentId);
    setSelectedCommentId(commentId);
    if (targetComment) {
      setActiveReplyTarget({
        commentId,
        replyId: null,
        displayName: targetComment.displayName,
        handle: targetComment.handle,
      });
    }
  };

  const handleReplyDraftChange = (commentId, value) => {
    const replyTarget =
      activeReplyTarget && activeReplyTarget.commentId === commentId ? activeReplyTarget : null;

    updateReplyDraftForTarget(commentId, value, replyTarget);
  };

  const handleReplySubmit = (commentId, payload) => {
    const draftValue = payload?.text ?? replyDrafts[commentId]?.value ?? "";
    const draft = draftValue.trim();
    if (!draft) return;

    const payloadTarget = payload?.replyTarget;
    const resolvedTarget =
      payloadTarget && payloadTarget.commentId === commentId
        ? payloadTarget
        : activeReplyTarget && activeReplyTarget.commentId === commentId
          ? activeReplyTarget
          : null;

    const newReply = {
      id: `local-reply-${Date.now()}`,
      displayName: CURRENT_USER_DISPLAY_NAME,
      handle: CURRENT_USER_HANDLE,
      initials: CURRENT_USER_INITIALS,
      avatarUrl: CURRENT_USER_AVATAR_URL,
      text: draft,
      postedAt: new Date().toISOString(),
      relativeTime: formatRelativeTime(new Date()),
      inReplyTo: resolvedTarget?.replyId ?? null,
      likes: 0,
      dislikes: 0,
    };

    setLocalReplies((prev) => ({
      ...prev,
      [commentId]: [...(prev[commentId] ?? []), newReply],
    }));

    setReplyReactions((prev) => ({
      ...prev,
      [`${commentId}:${newReply.id}`]: {
        likes: 0,
        dislikes: 0,
        liked: false,
        disliked: false,
      },
    }));

    const targetComment = (currentPost?.comments ?? []).find((comment) => comment.id === commentId);
    const basePost = currentPost ?? post;

    if (basePost) {
      const updatedPost = {
        ...basePost,
        stats: basePost.stats
          ? { ...basePost.stats, replies: (basePost.stats.replies ?? 0) + 1 }
          : basePost.stats,
      };

      setCurrentPost(updatedPost);
      onPostUpdate?.(updatedPost);
    }

    const fallbackTarget =
      resolvedTarget?.replyId && targetComment
        ? {
            commentId,
            replyId: null,
            displayName: targetComment.displayName,
            handle: targetComment.handle,
          }
        : resolvedTarget && resolvedTarget.commentId === commentId
          ? resolvedTarget
          : null;

    setActiveReplyTarget(fallbackTarget);
    updateReplyDraftForTarget(commentId, "", fallbackTarget);
  };

  const handleBackClick = () => {
    if (typeof onBack === "function") {
      onBack(currentPost);
    }
  };

  const handleConversationModeToggle = () => {
    setConversationMode((previous) =>
      previous === "discursion" ? "comentarios" : "discursion"
    );
    setDiscussionError(false);
  };

  const handleCommentOrderChange = (nextOrder) => {
    setCommentOrder(nextOrder === "top" ? "top" : "recientes");
  };

  const handleDiscussionLinkToggle = () => {
    setIsAddingDiscussionLink((previous) => !previous);
    setDiscussionLinkValue("");
  };

  const handleDiscussionLinkValueChange = (value) => {
    setDiscussionLinkValue(value ?? "");
  };

  const handleDiscussionAttachmentRemove = (type, id) => {
    setDiscussionAttachments((previous) => {
      if (type === "media") {
        return {
          ...previous,
          media: (previous.media ?? []).filter((item) => item.id !== id),
        };
      }

      return {
        ...previous,
        links: (previous.links ?? []).filter((item) => item.id !== id),
      };
    });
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

    const nextMode = conversationMode;
    const isDiscussion = nextMode === "discursion";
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

  const handleDiscussionFilesSelected = (event) => {
    const files = Array.from(event?.target?.files ?? []);
    if (!files.length) return;

    const remainingSlots = Math.max(4 - (discussionAttachments.media?.length ?? 0), 0);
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

  const handleAddDiscussionLink = () => {
    const trimmedValue = discussionLinkValue.trim();
    if (!trimmedValue) return;

    const nextLink = {
      id: `discussion-link-${Date.now()}-${discussionAttachments.links?.length ?? 0}`,
      url: trimmedValue,
      label: trimmedValue,
    };

    setDiscussionAttachments((previous) => ({
      ...previous,
      links: [...(previous.links ?? []), nextLink],
    }));
    setDiscussionLinkValue("");
    setIsAddingDiscussionLink(false);
    setDiscussionError(false);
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

  const isDiscussionMode = conversationMode === "discursion";
  const hasDiscussionEvidence = useMemo(() => {
    if (!isDiscussionMode) return true;

    return (
      (Array.isArray(discussionAttachments?.media) && discussionAttachments.media.length > 0) ||
      (Array.isArray(discussionAttachments?.links) && discussionAttachments.links.length > 0)
    );
  }, [discussionAttachments, isDiscussionMode]);

  const composerPlaceholder = isDiscussionMode
    ? "Comparte una discursión con pruebas visibles..."
    : "Escribe un comentario público...";

  const composerAriaLabel = isDiscussionMode
    ? "Añade una discursión con evidencias"
    : "Escribe un comentario público";

  const composerSubmitLabel = isDiscussionMode
    ? "Publicar revisión"
    : isSubmittingInlineComment
      ? "Comentando..."
      : "Comentar";

  const allComments = useMemo(() => currentPost?.comments ?? [], [currentPost]);
  const filteredComments = useMemo(() => {
    if (conversationMode === "discursion") {
      return allComments.filter((comment) => comment.mode === "discursion");
    }

    return allComments.filter((comment) => comment.mode !== "discursion");
  }, [allComments, conversationMode]);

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
          relativeTime: reply.relativeTime ?? reply.time ?? formatRelativeTime(reply.postedAt),
        })),
        ...(localReplies[comment.id] ?? []).map((reply) => ({
          ...reply,
          relativeTime: reply.relativeTime ?? formatRelativeTime(reply.postedAt),
        })),
      ];

      collections[comment.id] = mergedReplies;
    });

    return collections;
  }, [currentPost, localReplies]);

  const replyCounts = useMemo(() => {
    const counts = {};

    Object.entries(replyCollections).forEach(([commentId, replies]) => {
      counts[commentId] = replies.length;
    });

    return counts;
  }, [replyCollections]);

  const replyDraftValues = useMemo(() => {
    const entries = Object.entries(replyDrafts).map(([commentId, entry]) => [
      commentId,
      entry?.value ?? "",
    ]);

    return Object.fromEntries(entries);
  }, [replyDrafts]);

  const replySubmitDisabled = useMemo(() => {
    const next = {};

    Object.entries(replyDraftValues).forEach(([commentId, value]) => {
      next[commentId] = !(value && value.trim());
    });

    return next;
  }, [replyDraftValues]);

  const selectedComment = useMemo(
    () => orderedComments.find((comment) => comment.id === selectedCommentId) ?? null,
    [orderedComments, selectedCommentId]
  );

  const selectedReplies = useMemo(
    () => (selectedCommentId ? replyCollections[selectedCommentId] ?? [] : []),
    [replyCollections, selectedCommentId]
  );

  const preparedComments = useMemo(
    () =>
      orderedComments.map((comment) => {
        const mergedReplies = replyCollections[comment.id] ?? comment.replies ?? [];
        const attachmentCount =
          (comment.attachments?.media?.length ?? 0) + (comment.attachments?.links?.length ?? 0);

        return {
          ...comment,
          replies: mergedReplies,
          attachmentCount,
        };
      }),
    [orderedComments, replyCollections]
  );

  const isComposerSubmitDisabled =
    isSubmittingInlineComment || !inlineCommentValue.trim() || (isDiscussionMode && !hasDiscussionEvidence);

  const renderReactionButtons = (props) => <CommentReactionButtons {...props} />;

  const shouldRenderContent = Boolean(currentPost);
  const containerClassName = [styles.postDetail, className].filter(Boolean).join(" ");
  const commentListProps = shouldRenderContent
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
      }
    : {};

  const commentComposerProps = commentListProps;

  const renderConversationHeader = () => (
    <div className={styles.commentsHeader}>
      <div className={styles.commentTitleGroup}>
        <button
          type="button"
          className={`${styles.commentModeToggle} ${
            isDiscussionMode ? styles.commentModeToggleActive : ""
          }`.trim()}
          onClick={handleConversationModeToggle}
        >
          <i
            className={`fa-solid ${
              isDiscussionMode ? "fa-circle-nodes" : "fa-comments"
            } ${styles.commentModeToggleIcon}`}
            aria-hidden="true"
          ></i>
          <span className={styles.commentModeLabel}>
            {isDiscussionMode ? "Discusión con evidencias" : "Comentarios"}
          </span>
        </button>
      </div>
      <TabsNav
        tabs={COMMENT_ORDER_TABS}
        activeTab={commentOrder}
        onTabChange={handleCommentOrderChange}
        ariaLabel="Ordenar comentarios"
        className={`${styles.commentsTabs} ${styles.commentModeTabs}`.trim()}
      />
    </div>
  );

  const renderDiscussionToolbar = () => (
    <div className={styles.discussionToolbar}>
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
                <span>{option.label}</span>
              </button>
            );
          })}
        </div>
      ) : null}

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
          className={styles.composerActionButton}
          onClick={handleDiscussionLinkToggle}
          aria-pressed={isAddingDiscussionLink}
        >
          <i className="fa-solid fa-link" aria-hidden="true"></i>
          <span className="sr-only">Añadir enlace</span>
        </button>
      </div>
    </div>
  );

  const renderDiscussionAttachments = () => {
    const hasMedia = Array.isArray(discussionAttachments?.media) && discussionAttachments.media.length > 0;
    const hasLinks = Array.isArray(discussionAttachments?.links) && discussionAttachments.links.length > 0;

    if (!hasMedia && !hasLinks) return null;

    return (
      <div className={styles.discussionFields}>
        {hasMedia ? (
          <div className={styles.discussionMediaGrid}>
            {discussionAttachments.media.map((item) => (
              <figure key={item.id} className={styles.discussionMediaItem}>
                {item.type === "video" ? (
                  <video src={item.url} className={styles.discussionMedia} playsInline muted controls></video>
                ) : (
                  <img src={item.url} alt={item.name ?? "Adjunto"} className={styles.discussionMedia} />
                )}
                <button
                  type="button"
                  className={styles.discussionRemoveAttachment}
                  onClick={() => handleDiscussionAttachmentRemove("media", item.id)}
                  aria-label="Eliminar adjunto"
                >
                  <i className="fa-solid fa-xmark" aria-hidden="true"></i>
                </button>
              </figure>
            ))}
          </div>
        ) : null}

        {hasLinks ? (
          <ul className={styles.discussionLinkList}>
            {discussionAttachments.links.map((item) => (
              <li key={item.id} className={styles.discussionLinkItem}>
                <i className={`fa-solid fa-link ${styles.discussionLinkIcon}`} aria-hidden="true"></i>
                <a href={item.url} target="_blank" rel="noreferrer" className={styles.discussionLinkText}>
                  {item.label || item.url}
                </a>
                <button
                  type="button"
                  className={styles.discussionRemoveLink}
                  onClick={() => handleDiscussionAttachmentRemove("links", item.id)}
                  aria-label="Eliminar enlace"
                >
                  <i className="fa-solid fa-xmark" aria-hidden="true"></i>
                </button>
              </li>
            ))}
          </ul>
        ) : null}
      </div>
    );
  };

  const renderCommentComposer = () => (
    <section className={styles.commentComposer} aria-label="Compositor de comentarios">
      <div className={styles.commentComposerBody}>
        <div className={styles.commentComposerAvatar}>
          {CURRENT_USER_AVATAR_URL ? (
            <img src={CURRENT_USER_AVATAR_URL} alt="Avatar del autor" className={styles.commentComposerAvatarImage} />
          ) : (
            <span aria-hidden="true">{CURRENT_USER_INITIALS}</span>
          )}
        </div>
        <div className={styles.commentComposerFields}>
          <div className={styles.commentComposerField}>
            <textarea
              ref={inlineComposerRef}
              className={styles.commentComposerTextarea}
              placeholder={composerPlaceholder}
              aria-label={composerAriaLabel}
              value={inlineCommentValue}
              onChange={(event) => setInlineCommentValue(event.target.value)}
              rows={3}
            ></textarea>
          </div>

          {isDiscussionMode ? (
            <div className={styles.discussionFields}>
              {renderDiscussionToolbar()}
              {isAddingDiscussionLink ? (
                <div className={styles.discussionLinkInputRow}>
                  <input
                    type="url"
                    value={discussionLinkValue}
                    onChange={(event) => handleDiscussionLinkValueChange(event.target.value)}
                    placeholder="Pega un enlace de evidencia"
                  />
                  <div className={styles.discussionLinkActions}>
                    <button
                      type="button"
                      className={styles.discussionLinkCancel}
                      onClick={handleDiscussionLinkToggle}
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
              {renderDiscussionAttachments()}
              {discussionError ? (
                <p className={styles.discussionError} role="alert">
                  Añade al menos una evidencia o enlace para publicar tu discusión.
                </p>
              ) : null}
            </div>
          ) : null}
        </div>
      </div>
      <div className={styles.commentComposerFooter}>
        {!isDiscussionMode ? (
          <div className={styles.commentComposerMeta}>Comparte tu opinión con la redacción.</div>
        ) : null}
        <div className={styles.commentComposerActions}>
          {isDiscussionMode ? renderDiscussionToolbar() : null}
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

  const focusInlineComposer = () => {
    if (!inlineComposerRef?.current) return;
    inlineComposerRef.current.scrollIntoView({ behavior: "smooth", block: "center" });
    inlineComposerRef.current.focus?.();
  };

  if (!shouldRenderContent) {
    return null;
  }

  return (
    <div ref={containerRef} className={containerClassName}>
      <header className={styles.postDetailHeader}>
        <IconButton
          className={styles.postDetailBack}
          icon="fa-solid fa-arrow-left"
          label={backButtonAriaLabel}
          onClick={handleBackClick}
        />
        <span className={styles.postDetailTitle}>{title}</span>
      </header>
      <div className={styles.postDetailContent}>
        <div className={styles.postDetailScroll}>
          <Post
            post={currentPost}
            showTimestamp
            onOpenReply={focusInlineComposer}
            commentComposerProps={commentComposerProps}
          />
          <div className={styles.postDetailComments}>
            {renderConversationHeader()}
            {renderCommentComposer()}
            <PostComments {...commentListProps} />
          </div>
        </div>
      </div>
    </div>
  );
}

export default PostDetailPanel;
