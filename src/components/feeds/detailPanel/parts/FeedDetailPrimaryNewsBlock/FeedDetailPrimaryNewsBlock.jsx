import styles from "./FeedDetailPrimaryNewsBlock.module.css";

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
