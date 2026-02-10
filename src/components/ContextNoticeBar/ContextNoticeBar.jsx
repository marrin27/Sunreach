import { forwardRef } from "react";
import styles from "./ContextNoticeBar.module.css";

const ContextNoticeBar = forwardRef(function ContextNoticeBar(
  { className = "", text, actionLabel, onAction, actionAriaLabel, animated = false, ...rest },
  ref
) {
  return (
    <div
      ref={ref}
      className={`${styles.noticeBar} ${animated ? styles.noticeBarAnimated : ""} ${className}`.trim()}
      {...rest}
    >
      <span className={styles.noticeAccent} aria-hidden="true"></span>
      <span className={styles.noticeText}>{text}</span>
      {actionLabel ? (
        <button
          type="button"
          className={styles.noticeAction}
          onClick={onAction}
          aria-label={actionAriaLabel ?? actionLabel}
        >
          {actionLabel}
        </button>
      ) : null}
    </div>
  );
});

export default ContextNoticeBar;
