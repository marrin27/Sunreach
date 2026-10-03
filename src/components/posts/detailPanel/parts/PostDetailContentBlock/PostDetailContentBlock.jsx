import styles from "./PostDetailContentBlock.module.css";

/**
 * Renders the primary content block inside the detail panel.
 *
 * Active media highlighting is applied here because the primary row and page
 * rows share the same active-item scroll/focus behavior.
 *
 * @param {Object} props
 * @returns {JSX.Element}
 */
export default function PostDetailContentBlock({
  isActiveNews,
  setActiveItemRef,
  renderMiniHeader,
  currentNews,
  resolvedNews,
  resolvedShowPageLabel,
  mergedContentComponentProps,
}) {
  return (
    <div
      className={[
        styles.newsDetailItem,
        isActiveNews ? styles.activeMediaItem : "",
      ]
        .filter(Boolean)
        .join(" ")}
      ref={isActiveNews ? setActiveItemRef : null}
    >
      {renderMiniHeader(currentNews ?? resolvedNews, {
        ordinal: 1,
        showPageLabel: resolvedShowPageLabel,
        showActions: mergedContentComponentProps?.showActions,
      })}
    </div>
  );
}
