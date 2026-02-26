import {
  CURRENT_USER_AVATAR_URL,
  CURRENT_USER_INITIALS,
  buildTargetKey,
  combineClassNames,
} from "../../hooks/threadUtils";

import styles from "./FeedItemCommentComposer.module.css";

function autosizeTextarea(element) {
  if (!element) return;
  element.style.height = "auto";
  element.style.height = `${element.scrollHeight}px`;
}

export default function FeedItemCommentComposer({
  target,
  value,
  placeholder,
  onChange,
  onSubmit,
  className = "",
}) {
  const composerKey = buildTargetKey(target);

  return (
    <div className={combineClassNames(styles.inlineReplyComposer, className)} aria-label="Responder comentario">
      <div className={styles.inlineReplyComposerBody} data-target-key={composerKey}>
        <div className={styles.inlineReplyComposerAvatar} aria-hidden="true">
          {CURRENT_USER_AVATAR_URL ? (
            <img
              src={CURRENT_USER_AVATAR_URL}
              alt="Avatar del autor"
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
                Responder
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
