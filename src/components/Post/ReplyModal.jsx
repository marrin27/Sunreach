import { useEffect, useRef, useState } from "react";
import modalStyles from "../../shared/styles/ModalEditor.module.css";
import styles from "./ReplyModal.module.css";
import { formatAbsoluteTime } from "../../shared/utils/date";

export default function ReplyModal({ isOpen, onClose, post }) {
  const [mode, setMode] = useState("comentarios");
  const [text, setText] = useState("");
  const textareaRef = useRef(null);

  useEffect(() => {
    if (isOpen) {
      setText("");
      setMode("comentarios");
      setTimeout(() => textareaRef.current?.focus(), 50);
    }
  }, [isOpen]);

  useEffect(() => {
    const handleEscape = (event) => {
      if (event.key === "Escape" && isOpen) {
        onClose?.();
      }
    };
    window.addEventListener("keydown", handleEscape);
    return () => window.removeEventListener("keydown", handleEscape);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const postAuthor = post?.displayName || post?.handle || "Autor";
  const postTime = post?.postedAt ? formatAbsoluteTime(post.postedAt) : "";

  return (
    <div className={modalStyles.modalBackdrop} role="dialog" aria-modal="true" aria-label="Responder publicación">
      <div className={`${modalStyles.modalContent} ${styles.replyModal}`.trim()}>
        <header className={modalStyles.modalHeader}>
          <h2 className={modalStyles.modalTitle}>Responder</h2>
          <button type="button" className={modalStyles.modalCloseButton} onClick={onClose} aria-label="Cerrar">
            <i className="fa-solid fa-xmark" aria-hidden="true"></i>
          </button>
        </header>
        <div className={modalStyles.modalBody}>
          <article className={styles.replyPreview} aria-label="Publicación original">
            <div className={styles.replyPreviewMeta}>
              <span className={styles.replyPreviewAuthor}>{postAuthor}</span>
              {post?.handle ? <span className={styles.replyPreviewHandle}>{post.handle}</span> : null}
              {postTime ? (
                <>
                  <span aria-hidden="true">·</span>
                  <time className={styles.replyPreviewTime}>{postTime}</time>
                </>
              ) : null}
            </div>
            <p className={styles.replyPreviewText}>{post?.text}</p>
          </article>

          <div className={styles.replyComposer}>
            <div className={styles.replyComposerModes}>
              <button
                type="button"
                className={`${styles.replyModeButton} ${mode === "comentarios" ? styles.replyModeButtonActive : ""}`.trim()}
                onClick={() => setMode("comentarios")}
                aria-pressed={mode === "comentarios"}
              >
                <i className="fa-regular fa-comment-dots" aria-hidden="true"></i>
                <span>Comentario</span>
              </button>
              <button
                type="button"
                className={`${styles.replyModeButton} ${mode === "discursion" ? styles.replyModeButtonActive : ""}`.trim()}
                onClick={() => setMode("discursion")}
                aria-pressed={mode === "discursion"}
              >
                <i className="fa-solid fa-circle-nodes" aria-hidden="true"></i>
                <span>Discusión</span>
              </button>
            </div>
            <textarea
              ref={textareaRef}
              className={styles.replyComposerTextarea}
              placeholder={mode === "discursion" ? "Añade una discusión con evidencias..." : "Escribe tu respuesta..."}
              value={text}
              onChange={(event) => setText(event.target.value)}
              rows={4}
            ></textarea>
            <div className={styles.replyComposerActions}>
              <button type="button" className={styles.replyCancel} onClick={onClose}>
                Cancelar
              </button>
              <button
                type="button"
                className={`${styles.replySubmit} ${!text.trim() ? styles.replySubmitDisabled : ""}`.trim()}
                disabled={!text.trim()}
                onClick={() => {
                  setText("");
                  onClose?.();
                }}
              >
                Publicar
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
