import { useEffect, useRef, useState } from "react";
import IconButton from "../IconButton";
import styles from "./ReplyModal.module.css";
import { formatRelativeTime } from "../../shared/utils/date";
import { getProfileByHandle } from "../../shared/data/profiles";

const CURRENT_USER_INITIALS = "TU";
const CURRENT_USER_AVATAR_URL = "";
const DISCUSSION_INTENT_OPTIONS = [
  { id: "aclarar", label: "Aclarar", icon: "fa-regular fa-lightbulb" },
  { id: "refutar", label: "Refutar", icon: "fa-regular fa-shield-halved" },
];

export default function ReplyModal({
  isOpen,
  onClose,
  onOpenProfile,
  onSubmit,
  post,
  allowDiscussion = true,
  showComposerAttachments = false,
  stanceOptions = [],
  stanceValue = null,
  onStanceChange,
  onAddStance,
}) {
  const [mode, setMode] = useState("comentarios");
  const [text, setText] = useState("");
  const [discussionIntent, setDiscussionIntent] = useState("aclarar");
  const [isAddingLink, setIsAddingLink] = useState(false);
  const [isComposerFocused, setIsComposerFocused] = useState(false);
  const [isAddingStance, setIsAddingStance] = useState(false);
  const [stanceDraft, setStanceDraft] = useState("");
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
      setIsAddingLink(false);
      setDiscussionIntent("aclarar");
      setIsComposerFocused(false);
      setIsAddingStance(false);
      setStanceDraft("");
      setTimeout(() => {
        if (textareaRef.current) {
          autosizeTextarea(textareaRef.current);
          textareaRef.current.focus();
        }
      }, 50);
    }
  }, [isOpen]);

  useEffect(() => {
    if (!allowDiscussion && mode !== "comentarios") {
      setMode("comentarios");
    }
  }, [allowDiscussion, mode]);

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

  const resolvedProfile = getProfileByHandle(post?.handle, post ?? {});
  const postAuthor = resolvedProfile?.displayName || post?.displayName || post?.handle || "Autor";
  const postHandle = resolvedProfile?.handle || post?.handle || "";
  const postAvatar = resolvedProfile?.avatarUrl ?? post?.avatarUrl;
  const postTime = post?.relativeTime ?? (post?.postedAt ? formatRelativeTime(post.postedAt) : "");
  const composerClassName = `${styles.replyComposer} ${isComposerFocused ? styles.replyComposerFocused : ""}`.trim();
  const isDiscussionMode = allowDiscussion && mode === "discursion";
  const hasStanceOptions = stanceOptions.length > 0;

  const handleAddStance = () => {
    const trimmed = stanceDraft.trim();
    if (!trimmed || typeof onAddStance !== "function") {
      return;
    }

    const newId = onAddStance(trimmed);
    if (newId) {
      onStanceChange?.(newId);
    }
    setStanceDraft("");
    setIsAddingStance(false);
  };

  return (
    <div
      className={styles.modalBackdrop}
      role="dialog"
      aria-modal="true"
      aria-label="Responder publicación"
      onClick={(event) => event.stopPropagation()}
    >
      <div className={styles.replyModalSurface} onClick={(event) => event.stopPropagation()}>
        <header className={styles.replyModalHeader}>
          <h2 className={styles.replyModalTitle}>Responder</h2>
          <IconButton
            className={styles.replyModalClose}
            icon="fa-solid fa-xmark"
            label="Cerrar"
            onClick={onClose}
          />
        </header>
        <div className={styles.replyModalBody}>
          <article className={styles.replyPreview} aria-label="Publicación original">
            <button
              type="button"
              className={`${styles.replyPreviewAvatar} ${styles.replyPreviewAvatarButton}`.trim()}
              onClick={(event) => {
                event.stopPropagation();
                onOpenProfile?.(resolvedProfile ?? post);
              }}
              aria-label={`Abrir perfil de ${postAuthor}`}
            >
              {postAvatar ? (
                <img src={postAvatar} alt={`Avatar de ${postAuthor}`} className={styles.replyPreviewAvatarImage} />
              ) : (
                <span>{postAuthor?.[0]}</span>
              )}
            </button>
            <div className={styles.replyPreviewContent}>
              <div className={styles.replyPreviewMeta}>
                <span className={styles.replyPreviewAuthor}>{postAuthor}</span>
                {postHandle ? <span className={styles.replyPreviewHandle}>{postHandle}</span> : null}
                {postTime ? (
                  <>
                    <span aria-hidden="true">·</span>
                    <time className={styles.replyPreviewTime}>{postTime}</time>
                  </>
                ) : null}
              </div>
              <p className={styles.replyPreviewText}>{post?.text}</p>
            </div>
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
                {hasStanceOptions ? (
                  <div className={styles.replyComposerStance}>
                    <div className={styles.replyComposerStanceRow}>
                      <select
                        className={styles.replyComposerStanceSelect}
                        aria-label="Seleccionar postura"
                        value={stanceValue ?? ""}
                        onChange={(event) => onStanceChange?.(event.target.value)}
                      >
                        {stanceOptions.map((option) => (
                          <option key={option.id} value={option.id}>
                            {option.label}
                          </option>
                        ))}
                      </select>
                      <button
                        type="button"
                        className={styles.replyComposerStanceButton}
                        onClick={() => {
                          setIsAddingStance((current) => !current);
                          setStanceDraft("");
                        }}
                      >
                        Nueva postura
                      </button>
                    </div>
                    {isAddingStance ? (
                      <div className={styles.replyComposerStanceForm}>
                        <input
                          type="text"
                          className={styles.replyComposerStanceInput}
                          value={stanceDraft}
                          onChange={(event) => setStanceDraft(event.target.value)}
                          placeholder="Postura"
                          maxLength={48}
                        />
                        <div className={styles.replyComposerStanceActions}>
                          <button
                            type="button"
                            className={styles.replyComposerStanceSave}
                            onClick={handleAddStance}
                          >
                            Guardar
                          </button>
                          <button
                            type="button"
                            className={styles.replyComposerStanceCancel}
                            onClick={() => {
                              setIsAddingStance(false);
                              setStanceDraft("");
                            }}
                          >
                            Cancelar
                          </button>
                        </div>
                      </div>
                    ) : null}
                  </div>
                ) : null}
                {allowDiscussion ? (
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
                      <i className="fa-solid fa-pen-nib" aria-hidden="true"></i>
                      <span>Aportación</span>
                    </button>
                  </div>
                ) : null}
                <div className={styles.replyComposerField}>
                  <textarea
                    ref={textareaRef}
                    className={styles.replyComposerTextarea}
                    placeholder={
                      isDiscussionMode
                        ? "Escribe una aportación pública"
                        : "Escribe un comentario público…"
                    }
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
                {isDiscussionMode ? (
                  <div className={styles.discussionToolbar}>
                    <div className={styles.discussionToolbarActions}>
                      <label className={`${styles.composerActionButton} ${styles.composerActionButtonRequired}`.trim()}>
                        <input className={styles.hiddenInput} type="file" accept="image/*,video/*" multiple />
                        <i className="fa-regular fa-image" aria-hidden="true"></i>
                        <span className="sr-only">Adjuntar multimedia</span>
                      </label>
                      <button
                        type="button"
                        className={`${styles.composerActionButton} ${styles.composerActionButtonRequired}`.trim()}
                        aria-pressed={isAddingLink}
                        onClick={() => setIsAddingLink((prev) => !prev)}
                      >
                        <i className="fa-solid fa-link" aria-hidden="true"></i>
                        <span className="sr-only">Añadir enlace</span>
                      </button>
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
                              <span className={styles.discussionSwitchLabel}>{option.label}</span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                ) : showComposerAttachments ? (
                  <div className={styles.discussionToolbar}>
                    <div className={styles.discussionToolbarActions}>
                      <label className={styles.composerActionButton}>
                        <input
                          className={styles.hiddenInput}
                          type="file"
                          accept="image/*,video/*"
                          multiple
                        />
                        <i className="fa-regular fa-image" aria-hidden="true"></i>
                        <span className="sr-only">Adjuntar multimedia</span>
                      </label>
                      <button type="button" className={styles.composerActionButton}>
                        <i className="fa-solid fa-link" aria-hidden="true"></i>
                        <span className="sr-only">Añadir enlace</span>
                      </button>
                    </div>
                  </div>
                ) : null}
                <button
                  type="button"
                  className={`${styles.replySubmit} ${!text.trim() ? styles.replySubmitDisabled : ""}`.trim()}
                  disabled={!text.trim()}
                  onClick={() => {
                    setText("");
                    onSubmit?.();
                    onClose?.();
                  }}
                >
                  {isDiscussionMode ? "Aportar" : "Publicar"}
                </button>
              </div>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
