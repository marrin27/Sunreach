import { useEffect, useRef, useState } from "react";
import styles from "./ReplyModal.module.css";
import { formatAbsoluteTime } from "../../shared/utils/date";

const CURRENT_USER_INITIALS = "TU";
const CURRENT_USER_AVATAR_URL = "";

export default function ReplyModal({ isOpen, onClose, post }) {
  const [mode, setMode] = useState("comentarios");
  const [text, setText] = useState("");
  const [isComposerFocused, setIsComposerFocused] = useState(false);
  const textareaRef = useRef(null);

  const autosizeTextarea = (element) => {
    if (!element) return;
    element.style.height = "auto";
    element.style.height = `${element.scrollHeight}px`;
  };

  useEffect(() => {
    if (isOpen) {
      setText("");
      setMode("comentarios");
      setIsComposerFocused(false);
      setTimeout(() => {
        if (textareaRef.current) {
          autosizeTextarea(textareaRef.current);
          textareaRef.current.focus();
        }
      }, 50);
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
  const composerClassName = `${styles.replyComposer} ${isComposerFocused ? styles.replyComposerFocused : ""}`.trim();

  return (
    <div className={styles.modalBackdrop} role="dialog" aria-modal="true" aria-label="Responder publicación">
      <div className={styles.replyModalSurface}>
        <header className={styles.replyModalHeader}>
          <h2 className={styles.replyModalTitle}>Responder</h2>
          <button type="button" className={styles.replyModalClose} onClick={onClose} aria-label="Cerrar">
            <i className="fa-solid fa-xmark" aria-hidden="true"></i>
          </button>
        </header>
        <div className={styles.replyModalBody}>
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

          <section className={composerClassName} aria-label="Compositor de respuesta">
            <div className={styles.replyComposerBody}>
              <div className={styles.replyComposerAvatar} aria-hidden="true">
                {CURRENT_USER_AVATAR_URL ? (
                  <img
                    src={CURRENT_USER_AVATAR_URL}
                    alt="Avatar del autor"
                    className={styles.replyComposerAvatarImage}
                  />
                ) : (
                  <span>{CURRENT_USER_INITIALS}</span>
                )}
              </div>
              <div className={styles.replyComposerFields}>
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
                <div className={styles.replyComposerField}>
                  <textarea
                    ref={textareaRef}
                    className={styles.replyComposerTextarea}
                    placeholder={mode === "discursion" ? "Añade una discusión con evidencias..." : "Escribe tu respuesta..."}
                    value={text}
                    onChange={(event) => {
                      setText(event.target.value);
                      autosizeTextarea(event.target);
                    }}
                    onFocus={() => setIsComposerFocused(true)}
                    onBlur={() => setIsComposerFocused(false)}
                    rows={1}
                  ></textarea>
                </div>
              </div>
            </div>
            <div className={styles.replyComposerFooter}>
              <div className={styles.replyComposerActions}>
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
          </section>
        </div>
      </div>
    </div>
  );
}
