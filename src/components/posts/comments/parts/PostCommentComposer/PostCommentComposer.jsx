import { buildTargetKey, combineClassNames } from "../../hooks/threadUtils";
import Avatar from "@/components/users/Avatar";
import { getCurrentUser } from "@/features/user/repositories/currentUser";
import PendingFeatureNotice from "@/components/feedback/PendingFeatureNotice";
import { useI18n } from "@/i18n/I18nContext";
import styles from "./PostCommentComposer.module.css";

/**
 * Resizes an inline reply textarea to fit its content.
 *
 * @param {HTMLTextAreaElement|null} element - Textarea element to resize.
 * @returns {void}
 */
function autosizeTextarea(element) {
  if (!element) return;
  element.style.height = "auto";
  element.style.height = `${element.scrollHeight}px`;
}

/**
 * Inline composer used for replying to a comment or to an existing reply.
 *
 * The parent owns draft state; this component only renders the controlled field,
 * keeps the textarea height in sync with content, and submits the target key
 * back to the comment controller.
 *
 * @param {Object} props - Composer props.
 * @param {{commentId: string, replyId?: string}} props.target - Reply target.
 * @param {string} props.value - Controlled draft value.
 * @param {string} props.placeholder - Localized textarea placeholder.
 * @param {Function} props.onChange - Draft change handler.
 * @param {Function} props.onSubmit - Draft submit handler.
 * @param {string} [props.className=""] - Optional extra class name.
 * @returns {import("react").ReactElement} Inline reply composer.
 */
export default function PostCommentComposer({
  target,
  value,
  placeholder,
  onChange,
  onSubmit,
  className = "",
}) {
  const { t } = useI18n();
  const composerKey = buildTargetKey(target);
  const currentUser = getCurrentUser();

  return (
    <div
      className={combineClassNames(styles.inlineReplyComposer, className)}
      aria-label={t("comments.replyComposerLabel", {}, "Reply comment")}
    >
      <div className={styles.inlineReplyComposerBody} data-target-key={composerKey}>
        <div className={styles.inlineReplyComposerAvatar} aria-hidden="true">
          <Avatar
            avatarUrl={currentUser?.avatarUrl}
            displayName={currentUser?.displayName}
            handle={currentUser?.handle}
            className={styles.inlineReplyComposerAvatarImage}
          />
        </div>
        <div className={styles.inlineReplyComposerFields}>
          <div className={styles.inlineReplyComposerField}>
            <textarea
              className={styles.inlineReplyComposerTextarea}
              placeholder={placeholder}
              value={value}
              onChange={(event) => {
                onChange?.(target, event.target.value);
                autosizeTextarea(event.target);
              }}
              rows={2}
            ></textarea>
          </div>
          <PendingFeatureNotice message={t("comments.pendingEndpoint", {}, "Comments and replies are not saved yet: the backend endpoint is still under development.")} />
          <div className={styles.inlineReplyComposerFooter}>
            <div className={styles.inlineReplyComposerActions}>
              <button
                type="button"
                className={combineClassNames(
                  styles.inlineReplySubmit,
                  !value.trim() ? styles.inlineReplySubmitDisabled : ""
                )}
                disabled={!value.trim()}
                onClick={() => onSubmit?.(target)}
              >
                {t("post.actions.reply", {}, "Reply")}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
