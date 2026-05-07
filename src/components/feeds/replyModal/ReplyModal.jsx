import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import IconButton from "../../uiUtils/IconButton/IconButton";
import styles from "./ReplyModal.module.css";
import { formatRelativeTime } from "../../../utils/date";
import { getProfileByHandle } from "../../../repositories/profile/selectors";
import { useNewsProfileAction } from "@/components/feeds/profileActions/NewsProfileContext";
import { useI18n } from "../../../contexts/I18nContext";
import { resolveNewsedAt } from "../../../repositories/shared/dateContract";

const CURRENT_USER_INITIALS = "TU";
const CURRENT_USER_AVATAR_URL = "";

/**
 * Renders the modal composer used for replies and evidence-backed contributions.
 *
 * The modal supports a plain comment mode and a discussion/contribution mode.
 * Opinion detail can also pass stance options, but submission remains delegated
 * to the caller so feed domains can build their own payloads.
 *
 * @param {Object} props
 * @param {boolean} props.isOpen Whether the modal is visible.
 * @param {Function} [props.onClose] Close callback.
 * @param {Function} [props.onSubmit] Submit callback.
 * @param {Object} [props.news] Target news/opinion-shaped entity.
 * @returns {JSX.Element|null}
 */
export default function ReplyModal({
  isOpen,
  onClose,
  onOpenProfile,
  onSubmit,
  news,
  allowDiscussion = true,
  showComposerAttachments = false,
  stanceOptions = [],
  stanceValue = null,
  stanceDisplayValue = null,
  stanceLocked = false,
  onStanceChange,
  initialMode = "comentarios",
}) {
  const { t } = useI18n();
  const [mode, setMode] = useState("comentarios");
  const [text, setText] = useState("");
  const [discussionIntent, setDiscussionIntent] = useState("aclarar");
  const [isAddingLink, setIsAddingLink] = useState(false);
  const [isComposerFocused, setIsComposerFocused] = useState(false);
  const [isOtherStanceSelected, setIsOtherStanceSelected] = useState(false);
  const [stanceDraft, setStanceDraft] = useState("");
  const contextOpenProfile = useNewsProfileAction();
  const resolvedOpenProfile = onOpenProfile ?? contextOpenProfile;
  const textareaRef = useRef(null);
  const discussionIntentOptions = useMemo(
    () => [
      { id: "aclarar", label: t("feed.discussionIntentClarify", {}, "Aclarar"), icon: "fa-regular fa-lightbulb" },
      { id: "refutar", label: t("feed.discussionIntentRefute", {}, "Refutar"), icon: "fa-regular fa-shield-halved" },
    ],
    [t]
  );
  const otherStanceOption = useMemo(() => ({ id: "__stance-other__", label: t("common.other", {}, "Otra") }), [t]);
  const stanceSelectOptions = useMemo(
    () => (stanceOptions.length ? [...stanceOptions, otherStanceOption] : []),
    [stanceOptions, otherStanceOption]
  );

  const autosizeTextarea = (element) => {
    if (!element) return;
    // Reset before measuring so the textarea can shrink when text is deleted.
    element.style.height = "auto";
    element.style.height = `${element.scrollHeight}px`;
  };

  useEffect(() => {
    if (isOpen) {
      // Reinitialize transient draft state on every open. Persistent reply
      // state belongs to the caller, not to this modal instance.
      setText("");
      setMode(allowDiscussion && initialMode === "discursion" ? "discursion" : "comentarios");
      setIsAddingLink(false);
      setDiscussionIntent("aclarar");
      setIsComposerFocused(false);
      setIsOtherStanceSelected(stanceValue === otherStanceOption.id);
      setStanceDraft("");
      setTimeout(() => {
        if (textareaRef.current) {
          autosizeTextarea(textareaRef.current);
          textareaRef.current.focus();
        }
      }, 50);
    }
  }, [allowDiscussion, initialMode, isOpen, otherStanceOption.id, stanceValue]);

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

  const resolvedProfile = getProfileByHandle(news?.handle, news ?? {});
  const newsAuthor = resolvedProfile?.displayName || news?.displayName || news?.handle || "Autor";
  const newsHandle = resolvedProfile?.handle || news?.handle || "";
  const newsAvatar = resolvedProfile?.avatarUrl ?? news?.avatarUrl;
  const newsedAt = resolveNewsedAt(news);
  const newsTime = news?.relativeTime ?? (newsedAt ? formatRelativeTime(newsedAt) : "");
  const composerClassName = `${styles.replyComposer} ${isComposerFocused ? styles.replyComposerFocused : ""}`.trim();
  const isDiscussionMode = allowDiscussion && mode === "discursion";
  const hasStanceOptions = stanceSelectOptions.length > 0;
  const sanitizeStanceDraft = (value) =>
    value.replace(/[^\p{L}\p{N}\s]/gu, "").slice(0, 30);
  const handleStanceSelectChange = (nextValue) => {
    if (nextValue === otherStanceOption.id) {
      setIsOtherStanceSelected(true);
      onStanceChange?.(nextValue);
      return;
    }
    setIsOtherStanceSelected(false);
    onStanceChange?.(nextValue);
  };

  const modalContent = (
    <div
      className={styles.modalBackdrop}
      role="dialog"
      aria-modal="true"
      aria-label={t("feed.replyModalLabel", {}, "Responder publicación")}
      onClick={(event) => event.stopPropagation()}
    >
      <div className={styles.replyModalSurface} onClick={(event) => event.stopPropagation()}>
        <header className={styles.replyModalHeader}>
          <h2 className={styles.replyModalTitle}>{t("feed.actions.reply", {}, "Responder")}</h2>
          <IconButton
            className={styles.replyModalClose}
            icon="fa-solid fa-xmark"
            label={t("buttons.close", {}, "Cerrar")}
            onClick={onClose}
          />
        </header>
        <div className={styles.replyModalBody}>
          <article className={styles.replyPreview} aria-label={t("feed.originalPostLabel", {}, "Publicación original")}>
            <button
              type="button"
              className={`${styles.replyPreviewAvatar} ${styles.replyPreviewAvatarButton}`.trim()}
              onClick={(event) => {
                event.stopPropagation();
                resolvedOpenProfile?.(resolvedProfile ?? news);
              }}
              aria-label={`Abrir perfil de ${newsAuthor}`}
            >
              {newsAvatar ? (
                <img src={newsAvatar} alt={`Avatar de ${newsAuthor}`} className={styles.replyPreviewAvatarImage} />
              ) : (
                <span>{newsAuthor?.[0]}</span>
              )}
            </button>
            <div className={styles.replyPreviewContent}>
              <div className={styles.replyPreviewMeta}>
                <span className={styles.replyPreviewAuthor}>{newsAuthor}</span>
                {newsHandle ? <span className={styles.replyPreviewHandle}>{newsHandle}</span> : null}
                {newsTime ? (
                  <>
                    <span aria-hidden="true">·</span>
                    <time className={styles.replyPreviewTime}>{newsTime}</time>
                  </>
                ) : null}
              </div>
              <p className={styles.replyPreviewText}>{news?.text}</p>
            </div>
          </article>

          <section className={composerClassName} aria-label={t("feed.replyComposerLabel", {}, "Compositor de respuesta")}>
            <div className={styles.replyComposerBody}>
              <div className={styles.replyComposerAvatar} aria-hidden="true">
                {CURRENT_USER_AVATAR_URL ? (
                  <img
                    src={CURRENT_USER_AVATAR_URL}
                    alt={t("profile.avatarAlt", { name: t("nav.items.profile", {}, "perfil") }, "Avatar de {{name}}")}
                    className={styles.replyComposerAvatarImage}
                  />
                ) : (
                  <span>{CURRENT_USER_INITIALS}</span>
                )}
              </div>
              <div className={styles.replyComposerFields}>
                {allowDiscussion ? (
                  <div className={styles.replyComposerModes}>
                    <button
                      type="button"
                      className={`${styles.replyModeButton} ${mode === "comentarios" ? styles.replyModeButtonActive : ""}`.trim()}
                      onClick={() => setMode("comentarios")}
                      aria-pressed={mode === "comentarios"}
                    >
                      <i className="fa-regular fa-comment-dots" aria-hidden="true"></i>
                      <span>{t("feed.replyTypeComment", {}, "Comentario")}</span>
                    </button>
                    <button
                      type="button"
                      className={`${styles.replyModeButton} ${mode === "discursion" ? styles.replyModeButtonActive : ""}`.trim()}
                      onClick={() => setMode("discursion")}
                      aria-pressed={mode === "discursion"}
                    >
                      <i className="fa-solid fa-pen-nib" aria-hidden="true"></i>
                      <span>{t("feed.replyTypeContribution", {}, "Aportación")}</span>
                    </button>
                  </div>
                ) : null}
                <div className={styles.replyComposerField}>
                  <textarea
                    ref={textareaRef}
                    className={styles.replyComposerTextarea}
                    placeholder={
                      isDiscussionMode
                        ? t("feed.discussionContributionPlaceholder", {}, "Escribe una aportación pública")
                        : t("feed.publicCommentPlaceholder", {}, "Escribe un comentario público…")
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
                        <span className="sr-only">{t("composer.attachMediaLabel", {}, "Adjuntar multimedia")}</span>
                      </label>
                      <button
                        type="button"
                        className={`${styles.composerActionButton} ${styles.composerActionButtonRequired}`.trim()}
                        aria-pressed={isAddingLink}
                        onClick={() => setIsAddingLink((prev) => !prev)}
                      >
                        <i className="fa-solid fa-link" aria-hidden="true"></i>
                        <span className="sr-only">{t("composer.addLinkLabel", {}, "Añadir enlace")}</span>
                      </button>
                      <div className={styles.discussionToggleGroup}>
                        {discussionIntentOptions.map((option) => {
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
                      <label className={`${styles.composerActionButton} ${styles.composerActionButtonBlue}`.trim()}>
                        <input
                          className={styles.hiddenInput}
                          type="file"
                          accept="image/*,video/*"
                          multiple
                        />
                        <i className="fa-regular fa-image" aria-hidden="true"></i>
                        <span className="sr-only">{t("composer.attachMediaLabel", {}, "Adjuntar multimedia")}</span>
                      </label>
                      <button
                        type="button"
                        className={`${styles.composerActionButton} ${styles.composerActionButtonBlue}`.trim()}
                      >
                        <i className="fa-solid fa-link" aria-hidden="true"></i>
                        <span className="sr-only">{t("composer.addLinkLabel", {}, "Añadir enlace")}</span>
                      </button>
                      {hasStanceOptions ? (
                        <div className={styles.replyComposerStanceRow}>
                          <select
                            className={styles.replyComposerStanceSelect}
                            aria-label={t("feed.selectStanceLabel", {}, "Seleccionar postura")}
                            value={
                              isOtherStanceSelected
                                ? otherStanceOption.id
                                : stanceValue ?? ""
                            }
                            onChange={(event) => handleStanceSelectChange(event.target.value)}
                          >
                            {stanceSelectOptions.map((option) => (
                              <option key={option.id} value={option.id}>
                                {option.label}
                              </option>
                            ))}
                          </select>
                          {isOtherStanceSelected ? (
                            <div className={styles.replyComposerStanceOther}>
                              <input
                                type="text"
                                className={styles.replyComposerStanceOtherInput}
                                value={stanceDraft}
                                onChange={(event) => {
                                  const sanitized = sanitizeStanceDraft(event.target.value);
                                  setStanceDraft(sanitized);
                                }}
                                placeholder={t("feed.pollOptions.other", {}, "Otra")}
                                maxLength={30}
                              />
                              {stanceDraft ? (
                                <button
                                  type="button"
                                  className={styles.replyComposerStanceOtherClear}
                                  onClick={() => setStanceDraft("")}
                                  aria-label={t("feed.clearStanceLabel", {}, "Borrar postura")}
                                >
                                  <i className="fa-solid fa-xmark" aria-hidden="true"></i>
                                </button>
                              ) : null}
                            </div>
                          ) : null}
                        </div>
                      ) : null}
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
                  {isDiscussionMode
                    ? t("feed.contributeAction", {}, "Aportar")
                    : t("composer.publish", {}, "Publicar")}
                </button>
              </div>
            </div>
          </section>
        </div>
      </div>
    </div>
  );

  if (typeof document === "undefined") {
    return modalContent;
  }

  return createPortal(modalContent, document.body);
}
