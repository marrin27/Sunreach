import styles from "./FeedDetailCommentComposer.module.css";

export default function FeedDetailCommentComposer({
  currentUserAvatarUrl,
  currentUserInitials,
  inlineComposerRef,
  inlineCommentValue,
  setInlineCommentValue,
  composerPlaceholder,
  composerAriaLabel,
  resolvedAllowDiscussion,
  isDiscussionMode,
  renderDiscussionToolbar,
  resolvedCommentComposerExtras,
  isComposerSubmitDisabled,
  handleInlineCommentSubmit,
  composerSubmitLabel,
}) {
  return (
    <section className={styles.commentComposer}>
      <div className={styles.commentComposerTop}>
        <div className={styles.commentComposerAvatar} aria-hidden="true">
          {currentUserAvatarUrl ? (
            <img src={currentUserAvatarUrl} alt="Avatar del autor" className={styles.commentComposerAvatarImage} />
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
          {resolvedAllowDiscussion && isDiscussionMode ? renderDiscussionToolbar() : null}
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
