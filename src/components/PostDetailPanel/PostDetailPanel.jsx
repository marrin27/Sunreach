import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { Post } from "../Post";
import IconButton from "../IconButton";
import styles from "./PostDetailPanel.module.css";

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
  const [drafts, setDrafts] = useState({});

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
    setDrafts({});
  }, [post]);

  useEffect(() => {
    if (conversationMode === "discursion") {
      setSelectedCommentId(null);
      setActiveReplyTarget(null);
    }
  }, [conversationMode]);

  const handleBackClick = () => {
    if (typeof onBack === "function") {
      onBack(currentPost);
    }
  };

  if (!currentPost) {
    return null;
  }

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
  }, [commentOrder, filteredComments]);

  const containerClassName = [styles.postDetail, className].filter(Boolean).join(" ");
  const resolvedPostProps = {
    showComments: true,
    inlineComposerRef,
    conversationMode,
    onConversationModeChange: (mode) => {
      setConversationMode(mode);
      setDiscussionError(false);
    },
    inlineCommentValue,
    onInlineCommentChange: setInlineCommentValue,
    onInlineCommentSubmit: handleInlineCommentSubmit,
    isInlineCommentSubmitting: isSubmittingInlineComment,
    onOpenProfile,
    commentOrder,
    onCommentOrderChange: setCommentOrder,
    selectedCommentId,
    onSelectComment: setSelectedCommentId,
    activeReplyTarget,
    onSelectReplyTarget: setActiveReplyTarget,
    discussionIntent,
    onDiscussionIntentChange: setDiscussionIntent,
    discussionAttachments,
    onDiscussionAttachmentsChange: setDiscussionAttachments,
    discussionError,
    onDiscussionErrorChange: setDiscussionError,
    drafts,
    onDraftsChange: setDrafts,
    filteredComments,
    orderedComments,
  };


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
          <Post post={currentPost} {...resolvedPostProps} />
        </div>
      </div>
    </div>
  );
}

export default PostDetailPanel;
