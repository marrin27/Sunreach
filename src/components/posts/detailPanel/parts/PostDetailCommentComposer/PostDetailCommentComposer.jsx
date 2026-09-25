import styles from "./PostDetailCommentComposer.module.css";
import { useI18n } from "@/i18n/I18nContext";

/**
 * Renders the inline composer used by post detail conversations.
 *
 * The component is intentionally presentation-only: validation, payload
 * building, contribution attachments, and submit semantics remain in the detail
 * controller.
 *
 * @param {Object} props
 * @returns {JSX.Element}
 */
export default function FeedDetailCommentComposer({
  currentUserAvatarUrl,
  currentUserInitials,
  inlineComposerRef,
  inlineCommentValue,
  setInlineCommentValue,
  composerPlaceholder,
  composerAriaLabel,
  resolvedAllowContribution,
  isContributionMode,
  renderContributionToolbar,
  resolvedCommentComposerExtras,
  isComposerSubmitDisabled,
  handleInlineCommentSubmit,
  composerSubmitLabel,
}) {
  const { t } = useI18n();
  return (
    <section className={styles.commentComposer}>
      <div className={styles.commentComposerTop}>
        <div className={styles.commentComposerAvatar} aria-hidden="true">
          {currentUserAvatarUrl ? (
            <img
              src={currentUserAvatarUrl}
              alt={t("profile.avatarAlt", { name: t("nav.items.profile", {}, "profile") }, "Avatar of {{name}}")}
              className={styles.commentComposerAvatarImage}
            />
          ) : (
            <span aria-hidden="true">{currentUserInitials}</span>
          )}
        </div>
        <div className={styles.commentComposerFields}>
          <div className={styles.commentComposerField}>
            <textarea
              ref={inlineComposerRef}
              className={styles.commentComposerTextarea}
              placeholder={composerPlaceholder}
              aria-label={composerAriaLabel}
              value={inlineCommentValue}
              onChange={(event) => {
                setInlineCommentValue(event.target.value);
                const el = event.target;
                // Match the News composer behavior: collapse before measuring
                // so deleting text can shrink the textarea as well as grow it.
                el.style.height = "auto";
                el.style.height = `${el.scrollHeight}px`;
              }}
              rows={1}
            ></textarea>
          </div>
        </div>
      </div>
      <div className={styles.commentComposerFooter}>
        <div className={styles.commentComposerActions}>
          {resolvedAllowContribution && isContributionMode ? renderContributionToolbar() : null}
          {resolvedCommentComposerExtras
            ? typeof resolvedCommentComposerExtras === "function"
              ? resolvedCommentComposerExtras()
              : resolvedCommentComposerExtras
            : null}
          <button
            type="button"
            className={`${styles.commentSubmitButton} ${
              isComposerSubmitDisabled ? styles.commentSubmitButtonDisabled : ""
            }`.trim()}
            onClick={(event) => handleInlineCommentSubmit(event)}
            disabled={isComposerSubmitDisabled}
          >
            {composerSubmitLabel}
          </button>
        </div>
      </div>
    </section>
  );
}
