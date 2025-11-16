import { useLayoutEffect, useRef } from "react";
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
  postComponentProps = {},
}) {


  const containerRef = useRef(null);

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

  if (!post) {
    return null;
  }

  const handleBackClick = () => {
    if (typeof onBack === "function") {
      onBack(post);
    }
  };


  const handleReplyClick = () => {
    if (typeof onReply === "function") {
      onReply(post);
    }
  };

  const containerClassName = [styles.postDetail, className].filter(Boolean).join(" ");
  const resolvedPostProps = { showComments: true, ...postComponentProps };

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
          <Post post={post} {...resolvedPostProps} />
        </div>
      </div>
    </div>
  );
}

export default PostDetailPanel;
