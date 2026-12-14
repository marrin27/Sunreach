import styles from "./PostDetailCommentComposer.module.css";
import Avatar from "@/components/users/Avatar";
import PendingFeatureNotice from "@/components/feedback/PendingFeatureNotice";
import { useOptionalI18n } from "@/i18n/I18nContext";
import { getCurrentUser } from "@/features/user/repositories/currentUser";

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
export default function PostDetailCommentComposer({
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
  const { t } = useOptionalI18n();
  const currentUser = getCurrentUser();
  return (
    <section className={styles.commentComposer}>
      <div className={styles.commentComposerTop}>
        <div className={styles.commentComposerAvatar} aria-hidden="true">
          <Avatar
            avatarUrl={currentUser?.avatarUrl}
            displayName={currentUser?.displayName}
            handle={currentUser?.handle}
            className={styles.commentComposerAvatarImage}
          />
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
      <PendingFeatureNotice message={t("comments.pendingEndpoint", {}, "Comments and replies are not saved yet: the backend endpoint is still under development.")} />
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
