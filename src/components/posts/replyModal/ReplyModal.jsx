import { useEffect, useMemo, useRef, useState } from "react";
import { formatDisplayHandle } from "@/utils/text";
import { createPortal } from "react-dom";
import IconButton from "../../buttons/IconButton";
import Avatar from "../../users/Avatar";
import VisuallyHidden from "../../a11y/VisuallyHidden";
import { getCurrentUser } from "@/features/user/repositories/currentUser";
import styles from "./ReplyModal.module.css";
import { formatRelativeTime } from "@/utils/date";
import { resolveUserByHandle } from "@/features/user/repositories/selectors";
import { usePostProfileAction } from "@/components/posts/contexts";
import MentionText from "@/components/texts/MentionText";
import { useI18n } from "@/i18n/I18nContext";
import { resolvePublishedAt } from "@/contracts/dateResolution";


/**
 * Renders the modal composer used for replies and evidence-backed contributions.
 *
 * The modal supports a plain comment mode and a contribution mode.
 * Opinion detail can also pass stance options, but submission remains delegated
 * to the caller so post domains can build their own payloads.
 *
 * @param {Object} props
 * @param {boolean} props.isOpen Whether the modal is visible.
 * @param {Function} [props.onClose] Close callback.
 * @param {Function} [props.onSubmit] Submit callback.
 * @param {Object} [props.news] Target news/opinion-shaped entity.
 * @param {Function} [props.onOpenProfile] Profile navigation callback.
 * @param {boolean} [props.allowContribution=true] Whether contribution mode is available.
 * @param {boolean} [props.showComposerAttachments=false] Whether attachment controls appear.
 * @param {Array<Object>} [props.stanceOptions=[]] Opinion stance choices.
 * @param {string|null} [props.stanceValue=null] Current stance id.
 * @param {Function} [props.onStanceChange] Stance change callback.
 * @param {"comments"|"contribution"} [props.initialMode="comments"] Initial composer mode.
 * @returns {JSX.Element|null}
 */
export default function ReplyModal({
  isOpen,
  onClose,
  onOpenProfile,
  onSubmit,
  news,
  allowContribution = true,
  showComposerAttachments = false,
  stanceOptions = [],
  stanceValue = null,
  onStanceChange,
  initialMode = "comments",
}) {
  const { t } = useI18n();
  const currentUser = getCurrentUser();
  const [mode, setMode] = useState("comments");
  const [text, setText] = useState("");
  const [contributionIntent, setContributionIntent] = useState("aclarar");
  const [isAddingLink, setIsAddingLink] = useState(false);
  const [isComposerFocused, setIsComposerFocused] = useState(false);
  const [isOtherStanceSelected, setIsOtherStanceSelected] = useState(false);
  const [stanceDraft, setStanceDraft] = useState("");
const contextOpenProfile = usePostProfileAction();
  const resolvedOpenProfile = onOpenProfile ?? contextOpenProfile;
  const textareaRef = useRef(null);
  const contributionIntentOptions = useMemo(
    () => [
      { id: "aclarar", label: t("post.contributionIntentClarify", {}, "Clarify"), icon: "fa-regular fa-lightbulb" },
      { id: "refutar", label: t("post.contributionIntentRefute", {}, "Refute"), icon: "fa-solid fa-shield-halved" },
    ],
    [t]
  );
  const otherStanceOption = useMemo(() => ({ id: "__stance-other__", label: t("common.other", {}, "Other") }), [t]);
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
      setMode(allowContribution && initialMode === "contribution" ? "contribution" : "comments");
      setIsAddingLink(false);
      setContributionIntent("aclarar");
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
  }, [allowContribution, initialMode, isOpen, otherStanceOption.id, stanceValue]);

  useEffect(() => {
    if (!allowContribution && mode !== "comments") {
      setMode("comments");
    }
  }, [allowContribution, mode]);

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

  const resolvedUser = resolveUserByHandle(news?.handle, { allowFallback: true, fallbackUser: news ?? {} });
  const newsAuthor = resolvedUser?.displayName || news?.displayName || news?.handle || "Autor";
  const newsHandle = resolvedUser?.handle || news?.handle || "";
  const newsAvatar = resolvedUser?.avatarUrl ?? news?.avatarUrl;
  const publishedAt = resolvePublishedAt(news);
  const newsTime = news?.relativeTime ?? (publishedAt ? formatRelativeTime(publishedAt) : "");
  const composerClassName = `${styles.replyComposer} ${isComposerFocused ? styles.replyComposerFocused : ""}`.trim();
  const isContributionMode = allowContribution && mode === "contribution";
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
      aria-label={t("post.replyModalLabel", {}, "Reply to post")}
      onClick={(event) => event.stopPropagation()}
    >
      <div className={styles.replyModalSurface} onClick={(event) => event.stopPropagation()}>
        <header className={styles.replyModalHeader}>
          <h2 className={styles.replyModalTitle}>{t("post.actions.reply", {}, "Reply")}</h2>
          <IconButton
            className={styles.replyModalClose}
            icon="fa-solid fa-xmark"
            label={t("buttons.close", {}, "Close")}
            onClick={onClose}
          />
        </header>
        <div className={styles.replyModalBody}>
          <article className={styles.replyPreview} aria-label={t("post.originalPostLabel", {}, "Original post")}>
            <button
              type="button"
              className={`${styles.replyPreviewAvatar} ${styles.replyPreviewAvatarButton}`.trim()}
              onClick={(event) => {
                event.stopPropagation();
                resolvedOpenProfile?.(resolvedUser ?? news);
              }}
              aria-label={`Open profile of ${newsAuthor}`}
            >
              <Avatar
                avatarUrl={newsAvatar}
                displayName={newsAuthor}
                handle={newsHandle}
                className={styles.replyPreviewAvatarImage}
              />
            </button>
            <div className={styles.replyPreviewContent}>
              <div className={styles.replyPreviewMeta}>
                <span className={styles.replyPreviewAuthor}>{newsAuthor}</span>
                {newsHandle ? <span className={styles.replyPreviewHandle}>{formatDisplayHandle(newsHandle)}</span> : null}
                {newsTime ? (
                  <>
                    <span aria-hidden="true">·</span>
                    <time className={styles.replyPreviewTime}>{newsTime}</time>
                  </>
                ) : null}
              </div>
              <p className={styles.replyPreviewText}><MentionText text={news?.text} onOpenProfile={resolvedOpenProfile} /></p>
            </div>
          </article>

          <section className={composerClassName} aria-label={t("post.replyComposerLabel", {}, "Reply composer")}>
            <div className={styles.replyComposerBody}>
              <div className={styles.replyComposerAvatar} aria-hidden="true">
                <Avatar
                  avatarUrl={currentUser?.avatarUrl}
                  displayName={currentUser?.displayName}
                  handle={currentUser?.handle}
                  className={styles.replyComposerAvatarImage}
                />
              </div>
              <div className={styles.replyComposerFields}>
                {allowContribution ? (
                  <div className={styles.replyComposerModes}>
                    <button
                      type="button"
                      className={`${styles.replyModeButton} ${mode === "comments" ? styles.replyModeButtonActive : ""}`.trim()}
                      onClick={() => setMode("comments")}
                      aria-pressed={mode === "comments"}
                    >
                      <i className="fa-regular fa-comment-dots" aria-hidden="true"></i>
                      <span>{t("post.replyTypeComment", {}, "Comment")}</span>
                    </button>
                    <button
                      type="button"
                      className={`${styles.replyModeButton} ${mode === "contribution" ? styles.replyModeButtonActive : ""}`.trim()}
                      onClick={() => setMode("contribution")}
                      aria-pressed={mode === "contribution"}
                    >
                      <i className="fa-solid fa-pen-nib" aria-hidden="true"></i>
                      <span>{t("post.replyTypeContribution", {}, "Contribution")}</span>
                    </button>
                  </div>
                ) : null}
                <div className={styles.replyComposerField}>
                  <textarea
                    ref={textareaRef}
                    className={styles.replyComposerTextarea}
placeholder={
                        isContributionMode
                          ? t("post.contributionPlaceholder", {}, "Write a public contribution")
                          : t("post.publicCommentPlaceholder", {}, "Write a public comment…")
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
                {isContributionMode ? (
                  <div className={styles.contributionToolbar}>
                    <div className={styles.contributionToolbarActions}>
                      <label className={`${styles.composerActionButton} ${styles.composerActionButtonRequired}`.trim()}>
                        <input className={styles.hiddenInput} type="file" accept="image/*,video/*" multiple />
                        <i className="fa-regular fa-image" aria-hidden="true"></i>
                        <VisuallyHidden>{t("composer.attachMediaLabel", {}, "Attach media")}</VisuallyHidden>
                      </label>
                      <button
                        type="button"
                        className={`${styles.composerActionButton} ${styles.composerActionButtonRequired}`.trim()}
                        aria-pressed={isAddingLink}
                        onClick={() => setIsAddingLink((prev) => !prev)}
                      >
                        <i className="fa-solid fa-link" aria-hidden="true"></i>
                        <VisuallyHidden>{t("composer.addLink", {}, "Add link")}</VisuallyHidden>
                      </button>
                      <div className={styles.contributionToggleGroup}>
                        {contributionIntentOptions.map((option) => {
                          const isActive = option.id === contributionIntent;
                          return (
                            <button
                              key={option.id}
                              type="button"
                              className={`${styles.contributionSwitchButton} ${
                                isActive ? styles.contributionSwitchButtonActive : ""
                              }`.trim()}
                              onClick={() => setContributionIntent(option.id)}
                            >
                              <i className={option.icon} aria-hidden="true"></i>
                              <span className={styles.contributionSwitchLabel}>{option.label}</span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                ) : showComposerAttachments ? (
                  <div className={styles.contributionToolbar}>
                    <div className={styles.contributionToolbarActions}>
                      <label className={`${styles.composerActionButton} ${styles.composerActionButtonBlue}`.trim()}>
                        <input
                          className={styles.hiddenInput}
                          type="file"
                          accept="image/*,video/*"
                          multiple
                        />
                        <i className="fa-regular fa-image" aria-hidden="true"></i>
                        <VisuallyHidden>{t("composer.attachMediaLabel", {}, "Attach media")}</VisuallyHidden>
                      </label>
                      <button
                        type="button"
                        className={`${styles.composerActionButton} ${styles.composerActionButtonBlue}`.trim()}
                      >
                        <i className="fa-solid fa-link" aria-hidden="true"></i>
                        <VisuallyHidden>{t("composer.addLink", {}, "Add link")}</VisuallyHidden>
                      </button>
                      {hasStanceOptions ? (
                        <div className={styles.replyComposerStanceRow}>
                          <select
                            className={styles.replyComposerStanceSelect}
                            aria-label={t("post.selectStanceLabel", {}, "Select stance")}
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
                                placeholder={t("post.pollOptions.other", {}, "Other")}
                                maxLength={30}
                              />
                              {stanceDraft ? (
                                <button
                                  type="button"
                                  className={styles.replyComposerStanceOtherClear}
                                  onClick={() => setStanceDraft("")}
                                  aria-label={t("post.clearStanceLabel", {}, "Clear stance")}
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
                  {isContributionMode
                    ? t("post.contributeAction", {}, "Contribute")
                    : t("composer.publish", {}, "Publish")}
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
