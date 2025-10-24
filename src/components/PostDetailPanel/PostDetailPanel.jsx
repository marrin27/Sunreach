import { Post } from "../Post";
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
    <div className={containerClassName}>
      <header className={styles.postDetailHeader}>
        <button
          type="button"
          className={styles.postDetailBack}
          onClick={handleBackClick}
          aria-label={backButtonAriaLabel}
        >
          <i className="fa-solid fa-arrow-left" aria-hidden="true"></i>
        </button>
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
