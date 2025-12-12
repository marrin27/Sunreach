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
    showReplyButton = false,
    replyLabel = "Comentar",
    onReply,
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
    }, [post]);

  const handleBackClick = () => {
      if (typeof onBack === "function") {
        onBack(currentPost);
      }
    };

  const handleBackClick = () => {
      if (typeof onBack === "function") {
        onBack(currentPost);
      }
    };

    const handleReplyClick = () => {
      if (typeof onReply === "function") {
        onReply(currentPost);
      }
    };

    const resolvedOnCreateComment = useMemo(
      () => (typeof onCreateComment === "function" ? onCreateComment : null),
      [onCreateComment]
    );

    if (!currentPost) {
      return null;
    }

    const handleInlineCommentSubmit = async (submittedValue, sourcePost) => {
      const basePost = sourcePost ?? currentPost;
      const targetPostId = basePost?.id;
      const trimmedValue = (submittedValue ?? "").trim();

      if (!targetPostId || !trimmedValue) {
        return;
      }

      const payload = { text: trimmedValue };
      setIsSubmittingInlineComment(true);

      try {
        let newComment = null;
        if (resolvedOnCreateComment) {
          newComment = await resolvedOnCreateComment(targetPostId, payload);
        }

        if (!newComment) {
          newComment = {
            id: `local-comment-${Date.now()}`,
            displayName: "Redacción 24/7",
            handle: "@tu_redaccion",
            initials: "TU",
            avatarUrl:
              "https://images.unsplash.com/photo-1521737604893-d14cc237f11d?auto=format&fit=crop&w=200&q=80",
            text: trimmedValue,
            postedAt: new Date().toISOString(),
            likes: 0,
            dislikes: 0,
            replies: [],
            mode: conversationMode,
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
        if (typeof onPostUpdate === "function") {
          onPostUpdate(updatedPost);
        }
        setInlineCommentValue("");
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
        {showReplyButton ? (
          <button
            type="button"
            className={styles.postDetailReplyButton}
            onClick={handleReplyClick}
          >
            {replyLabel}
          </button>
        ) : null}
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
