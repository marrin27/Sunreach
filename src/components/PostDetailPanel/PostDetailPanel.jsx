import { useEffect, useLayoutEffect, useRef, useState } from "react";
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
    // Estado específico de discusiones
    const [discussionIntent, setDiscussionIntent] = useState("aclarar");
    const [discussionMediaItems, setDiscussionMediaItems] = useState([]);
    const [discussionLinkItems, setDiscussionLinkItems] = useState([]);
    const [discussionError, setDiscussionError] = useState(false);
    const [isAddingDiscussionLink, setIsAddingDiscussionLink] = useState(false);
    const [discussionLinkValue, setDiscussionLinkValue] = useState("");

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
      setCommentOrder("recientes");
      setIsSubmittingInlineComment(false);

      // reset discusión
      setDiscussionIntent("aclarar");
      setDiscussionMediaItems([]);
      setDiscussionLinkItems([]);
      setDiscussionError(false);
      setIsAddingDiscussionLink(false);
      setDiscussionLinkValue("");
    }, [post]);


  const handleBackClick = () => {
      if (typeof onBack === "function") {
        onBack(currentPost);
      }
    };

    if (!currentPost) {
      return null;
    }

    const handleToggleDiscussionLink = () => {
      setIsAddingDiscussionLink((previous) => !previous);
      setDiscussionLinkValue("");
      setDiscussionError(false);
    };

    const handleInlineCommentSubmit = async (submittedValue, sourcePost) => {
      const basePost = sourcePost ?? currentPost;
      const targetPostId = basePost?.id;
      const trimmedValue = (submittedValue ?? "").trim();

      if (!targetPostId || !trimmedValue) {
        return;
      }

      const isDiscussion = conversationMode === "discursion";

      if (
        isDiscussion &&
        discussionMediaItems.length === 0 &&
        discussionLinkItems.length === 0
      ) {
        setDiscussionError(true);
        return;
      }

      const payload = {
        text: trimmedValue,
        mode: conversationMode,
        intent: isDiscussion ? discussionIntent : undefined,
        attachments: isDiscussion
          ? {
              media: discussionMediaItems,
              links: discussionLinkItems,
            }
          : undefined,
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
            mode: conversationMode,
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
        setDiscussionMediaItems([]);
        setDiscussionLinkItems([]);
        setDiscussionError(false);
      } catch (error) {
        console.error("No se pudo publicar el comentario", error);
      } finally {
        setIsSubmittingInlineComment(false);
      }
    };

    const containerClassName = [styles.postDetail, className].filter(Boolean).join(" ");
    const resolvedPostProps = {
      showComments: true,
      inlineComposerRef,
      conversationMode,
      onConversationModeChange: setConversationMode,
      inlineCommentValue,
      onInlineCommentChange: setInlineCommentValue,
      onInlineCommentSubmit: handleInlineCommentSubmit,
      isInlineCommentSubmitting: isSubmittingInlineComment,
      onOpenProfile,

      // 👇 DISCUSIÓN
      discussionIntent,
      onDiscussionIntentChange: setDiscussionIntent,
      discussionMediaItems,
      onDiscussionMediaItemsChange: setDiscussionMediaItems,
      discussionLinkItems,
      onDiscussionLinkItemsChange: setDiscussionLinkItems,
      isAddingDiscussionLink,
      onToggleDiscussionLink: handleToggleDiscussionLink,
      discussionLinkValue,
      onDiscussionLinkValueChange: setDiscussionLinkValue,
      discussionError,
      commentOrder,
      onCommentOrderChange: setCommentOrder,
      onDiscussionErrorChange: setDiscussionError,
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
