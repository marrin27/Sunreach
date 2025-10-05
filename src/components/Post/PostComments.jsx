import styles from "./Post.module.css";

const CURRENT_USER_INITIALS = "TU";

function formatCount(value = 0) {
  return new Intl.NumberFormat("es-ES").format(value);
}

export default function PostComments({ comments = [], onCompose }) {
  return (
    <section className={styles.commentsSection} aria-label="Comentarios de la noticia">
      <header className={styles.commentsHeader}>
        <h3 className={styles.commentsTitle}>Comentarios</h3>
        <span className={styles.commentsCount}>
          {comments.length === 1
            ? "1 comentario"
            : `${comments.length} comentarios`}
        </span>
      </header>

      <div className={styles.commentComposer}>
        <span className={styles.commentAvatar} aria-hidden="true">
          {CURRENT_USER_INITIALS}
        </span>
        <button
          type="button"
          className={styles.commentPrompt}
          aria-label="Escribe un comentario público"
          onClick={onCompose}
        >
          Escribe un comentario público...
        </button>
        <button type="button" className={styles.commentSubmit} onClick={onCompose}>
          Comentar
        </button>
      </div>

      <div className={styles.commentListWrapper}>
        {comments.length > 0 ? (
          <ul className={styles.commentList}>
            {comments.map((comment) => (
              <li key={comment.id} className={styles.commentItem}>
                <span className={styles.commentAvatar} aria-hidden="true">
                  {comment.initials}
                </span>
                <div className={styles.commentBody}>
                  <div className={styles.commentMeta}>
                    <span className={styles.commentDisplayName}>{comment.displayName}</span>
                    {comment.isVerified ? (
                      <i
                        className={`fa-solid fa-circle-check ${styles.commentVerifiedIcon}`}
                        aria-label="Cuenta verificada"
                      ></i>
                    ) : null}
                    <span className={styles.commentHandle}>{comment.handle}</span>
                    <span aria-hidden="true">·</span>
                    <span className={styles.commentTime}>{comment.time}</span>
                  </div>
                  <p className={styles.commentText}>{comment.text}</p>
                  <div className={styles.commentActions}>
                    <button
                      type="button"
                      className={styles.commentActionButton}
                      aria-label={`Me gusta (${comment.likes ?? 0})`}
                    >
                      <i className="fa-regular fa-thumbs-up" aria-hidden="true"></i>
                      <span>{formatCount(comment.likes ?? 0)}</span>
                    </button>
                    <button
                      type="button"
                      className={styles.commentActionButton}
                      aria-label={`No me gusta (${comment.dislikes ?? 0})`}
                    >
                      <i className="fa-regular fa-thumbs-down" aria-hidden="true"></i>
                      <span>{formatCount(comment.dislikes ?? 0)}</span>
                    </button>
                    <button type="button" className={styles.commentSecondaryAction}>
                      Responder
                    </button>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <p className={styles.commentEmpty}>Sé el primero en comentar</p>
        )}
      </div>
    </section>
  );
}
