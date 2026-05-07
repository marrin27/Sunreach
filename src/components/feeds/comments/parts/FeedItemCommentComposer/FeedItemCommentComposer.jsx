import {
  CURRENT_USER_AVATAR_URL,
  CURRENT_USER_INITIALS,
  buildTargetKey,
  combineClassNames,
} from "../../hooks/threadUtils";
import { useI18n } from "../../../../../contexts/I18nContext";
import styles from "./FeedItemCommentComposer.module.css";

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
export default function FeedItemCommentComposer({
  target,
  value,
  placeholder,
  onChange,
  onSubmit,
  className = "",
}) {
  const { t } = useI18n();
  const composerKey = buildTargetKey(target);

  return (
    <div
      className={combineClassNames(styles.inlineReplyComposer, className)}
      aria-label={t("comments.replyComposerLabel", {}, "Responder comentario")}
    >
      <div className={styles.inlineReplyComposerBody} data-target-key={composerKey}>
        <div className={styles.inlineReplyComposerAvatar} aria-hidden="true">
          {CURRENT_USER_AVATAR_URL ? (
              <img
                src={CURRENT_USER_AVATAR_URL}
                alt={t("profile.avatarAlt", { name: t("nav.items.profile", {}, "perfil") }, "Avatar de {{name}}")}
                className={styles.inlineReplyComposerAvatarImage}
              />
          ) : (
            <span>{CURRENT_USER_INITIALS}</span>
          )}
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
                {t("feed.actions.reply", {}, "Responder")}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
