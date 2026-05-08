import styles from "./FeedDetailPrimaryNewsBlock.module.css";

/**
 * Renders the primary news block inside the detail panel.
 *
 * Active media highlighting is applied here because the primary row and page
 * rows share the same active-item scroll/focus behavior.
 *
 * @param {Object} props
 * @returns {JSX.Element}
 */
export default function FeedDetailPrimaryNewsBlock({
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
        pageLabel: resolvedShowPageLabel ? "Página 1" : null,
        showActions: mergedContentComponentProps?.showActions,
      })}
    </div>
  );
}
