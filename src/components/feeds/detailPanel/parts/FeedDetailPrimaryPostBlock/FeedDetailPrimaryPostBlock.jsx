import styles from "../../FeedDetailPanel.module.css";

export default function FeedDetailPrimaryPostBlock({
  isActivePost,
  setActiveItemRef,
  renderMiniHeader,
  currentPost,
  resolvedPost,
  resolvedShowPageLabel,
  mergedContentComponentProps,
}) {
  return (
    <div
      className={[
        styles.postDetailItem,
        isActivePost ? styles.activeMediaItem : "",
      ]
        .filter(Boolean)
        .join(" ")}
      ref={isActivePost ? setActiveItemRef : null}
    >
      {renderMiniHeader(currentPost ?? resolvedPost, {
        pageLabel: resolvedShowPageLabel ? "Página 1" : null,
        showActions: mergedContentComponentProps?.showActions,
      })}
    </div>
  );
}
