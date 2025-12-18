import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { Post } from "../Post";
import IconButton from "../IconButton";
import styles from "./PostDetailPanel.module.css";
import CommentReactionButtons from "../Post/CommentReactionButtons";
import { formatRelativeTime } from "../../shared/utils/date";
import PostComments from "../Post/PostComments/PostComments";
import commentStyles from "../Post/PostComments/PostComments.module.css";
import { TabsNav } from "../TabsNav";
import CommentActionButton from "../Post/CommentActionButton";

const CURRENT_USER_INITIALS = "TU";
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
  // Estado específico de discusiones
  const [discussionIntent, setDiscussionIntent] = useState("aclarar");
  const [discussionAttachments, setDiscussionAttachments] = useState({ media: [], links: [] });
  const [discussionError, setDiscussionError] = useState(false);
  const [isAddingDiscussionLink, setIsAddingDiscussionLink] = useState(false);
  const [replyDrafts, setReplyDrafts] = useState({});
  const [localReplies, setLocalReplies] = useState({});
  const [commentReactions, setCommentReactions] = useState({});
  const [replyReactions, setReplyReactions] = useState({});
  const [isComposerFocused, setIsComposerFocused] = useState(false);
  const scrollRef = useRef(null);

  const scrollKey = `post-detail-scroll:${currentPost?.id ?? "unknown"}`;

  const persistScrollPosition = useCallback(() => {
    const el = scrollRef.current;
    if (!el) return;
    sessionStorage.setItem(scrollKey, String(el.scrollTop ?? 0));
  }, [scrollKey]);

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
    if (!commentId) {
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
        const relativeTime = comment.relativeTime ?? comment.time ?? formatRelativeTime(comment.postedAt);
        const displayTime = comment.time ?? relativeTime;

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
  const containerClassName = [styles.postDetail, className].filter(Boolean).join(" ");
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
      }
    : {};

  const commentComposerProps = commentThreadProps;

  const renderCommentMeta = (comment) => (
    <div className={commentStyles.commentMeta}>
      <button
        type="button"
        className={commentStyles.commentDisplayNameButton}
        onClick={(event) => {
          event.stopPropagation();
          onOpenProfile?.(comment);
        }}
        aria-label={`Abrir perfil de ${comment.displayName}`}
      >
        <span className={commentStyles.commentDisplayName}>{comment.displayName}</span>
      </button>
      {comment.isVerified ? (
        <i className={`fa-solid fa-circle-check ${commentStyles.commentVerifiedIcon}`} aria-label="Cuenta verificada"></i>
      ) : null}
      <button
        type="button"
        className={commentStyles.commentHandleButton}
        onClick={(event) => {
          event.stopPropagation();
          onOpenProfile?.(comment);
        }}
        aria-label={`Abrir perfil de ${comment.displayName}`}
      >
        <span className={commentStyles.commentHandle}>{comment.handle || formatMention(comment.handle, comment.displayName)}</span>
      </button>
      <span aria-hidden="true">·</span>
      <span className={commentStyles.commentTime}>{comment.relativeTime ?? comment.time}</span>
    </div>
  );

  const renderCommentAvatar = (comment) => {
    const baseHandle = comment.handle?.replace(/^@/, "") ?? "";
    const initials = (comment.initials || baseHandle.slice(0, 2) || comment.displayName?.slice(0, 2) || "??")
      .toString()
      .trim()
      .slice(0, 2)
      .toUpperCase();

    return (
      <div className={`${commentStyles.commentAvatar} ${commentStyles.commentAvatarButton}`.trim()} aria-hidden="true">
        {comment.avatarUrl ? (
          <img src={comment.avatarUrl} alt="" className={commentStyles.commentAvatarImage} loading="lazy" />
        ) : (
          <span className={commentStyles.commentAvatarInitials}>{initials}</span>
        )}
      </div>
    );
  };

  const renderCommentActions = (comment) => {
    const reaction =
      commentReactions[comment.id] ?? {
        likes: comment.likes ?? 0,
        dislikes: comment.dislikes ?? 0,
        liked: false,
        disliked: false,
      };

      return (
        <div className={commentStyles.commentActions}>
          <CommentActionButton
            icon="fa-regular fa-comment-dots"
            activeIcon="fa-solid fa-comment-dots"
          label={`Respuestas (${comment.replies?.length ?? 0})`}
          title={`Respuestas (${comment.replies?.length ?? 0})`}
          count={comment.replies?.length ?? 0}
          isActive={selectedCommentId === comment.id}
          onClick={(event) => {
            event.stopPropagation();
            handleCommentSelect(comment.id);
          }}
        />
        {renderReactionButtons({
          reaction,
          onLike: (event) => {
            event.stopPropagation();
            toggleCommentReaction(comment.id, "like");
          },
          onDislike: (event) => {
            event.stopPropagation();
            toggleCommentReaction(comment.id, "dislike");
          },
        })}
      </div>
    );
  };

  const renderCommentMedia = (comment) => {
    const mediaItems = comment.mediaItems ?? mapCommentMediaItems(comment);
    if (!mediaItems.length) return null;

    if (mediaItems.length === 1) {
      const item = mediaItems[0];
      return (
        <div className={commentStyles.commentMedia} data-count="1">
          <figure className={`${commentStyles.commentMediaItem} ${commentStyles.commentMediaSingle}`.trim()}>
            {item.type === "video" ? (
              <video
                src={item.url}
                className={commentStyles.commentMediaVisual}
                controls
                playsInline
                muted
              ></video>
            ) : (
              <img
                src={item.url}
                alt={item.alt ?? "Contenido relacionado con el comentario"}
                className={commentStyles.commentMediaVisual}
                loading="lazy"
              />
            )}
          </figure>
        </div>
      );
    }

    const gridClassName = `${commentStyles.commentMediaGrid} ${
      mediaItems.length === 3 ? commentStyles.commentMediaGridThree : ""
    }`.trim();

    return (
      <div className={commentStyles.commentMedia} data-count={mediaItems.length}>
        <div className={gridClassName} data-count={mediaItems.length}>
          {mediaItems.map((item) => (
            <figure key={item.id ?? item.url} className={commentStyles.commentMediaItem}>
              {item.type === "video" ? (
                <video
                  src={item.url}
                  className={commentStyles.commentMediaVisual}
                  controls
                  playsInline
                  muted
                ></video>
              ) : (
                <img
                  src={item.url}
                  alt={item.alt ?? "Contenido relacionado con el comentario"}
                  className={commentStyles.commentMediaVisual}
                  loading="lazy"
                />
              )}
            </figure>
          ))}
        </div>
      </div>
    );
  };

  const renderCommentList = () => {
    if (!preparedComments.length) {
      return (
        <section className={`${commentStyles.commentsSection} ${commentStyles.commentListSection}`.trim()} aria-label="Comentarios">
          <p className={commentStyles.commentEmpty}>No hay comentarios aún</p>
        </section>
      );
    }

    return (
      <section className={`${commentStyles.commentsSection} ${commentStyles.commentListSection}`.trim()} aria-label="Comentarios">
        <div className={commentStyles.commentListWrapper}>
          <ul className={commentStyles.commentList}>
            {preparedComments.map((comment) => {
              const isActive = selectedCommentId === comment.id;
              return (
                <li key={comment.id}>
                  <button
                    type="button"
                    className={`${commentStyles.commentItem} ${isActive ? commentStyles.commentItemActive : ""}`.trim()}
                    onClick={() => handleCommentSelect(comment.id)}
                    aria-pressed={isActive}
                  >
                    {renderCommentAvatar(comment)}
                    <div className={commentStyles.commentBody}>
                      {renderCommentMeta(comment)}
                      <p className={commentStyles.commentText}>{comment.text}</p>
                      {renderCommentMedia(comment)}
                      {renderCommentActions(comment)}
                    </div>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      </section>
    );
  };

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
                  <span>{option.label}</span>
                </button>
              );
            })}
          </div>
        ) : null}
      </div>
    </div>
  );

  const renderCommentComposer = () => {
    const composerClassName = `${styles.commentComposer} ${
      isComposerFocused ? styles.commentComposerFocused : ""
    }`.trim();

    return (
      <section className={composerClassName} aria-label="Compositor de comentarios">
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

        </div>
      </div>
      <div className={styles.commentComposerFooter}>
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
        <div ref={scrollRef} className={styles.postDetailScroll}>
          <Post
            post={currentPost}
            showTimestamp
            onOpenReply={focusInlineComposer}
            commentComposerProps={commentComposerProps}
          />
          <div className={styles.postDetailComments}>
            {renderConversationHeader()}
            {renderCommentComposer()}
            {renderCommentList()}
            <PostComments {...commentThreadProps} />
          </div>
        </div>
      </div>
    </div>
  );
}

export default PostDetailPanel;
