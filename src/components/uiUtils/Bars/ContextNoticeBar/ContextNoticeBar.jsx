import { forwardRef } from "react";
import styles from "./ContextNoticeBar.module.css";

/**
 * ContextNoticeBar component.
 *
 * Renders a notice bar with text and optional action button.
 *
 * @param {Object} props - Component props.
 * @param {string} [props.className=""] - Additional class name.
 * @param {string} props.text - Notice text.
 * @param {string} [props.actionLabel] - Label for action button.
 * @param {Function} [props.onAction] - Callback for action.
 * @param {string} [props.actionAriaLabel] - Aria label for action.
 * @param {boolean} [props.animated=false] - Whether animated.
 * @returns {import("react").ReactElement} The notice bar.
 */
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
