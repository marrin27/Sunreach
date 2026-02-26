import styles from "../../FeedDetailPanel.module.css";

export default function FeedDetailPagesList({
  postPages,
  currentPost,
  isActivePage,
  setActiveItemRef,
  renderMiniHeader,
  resolvedShowPageLabel,
}) {
  if (!postPages.length) {
    return null;
  }

  return (
    <div className={styles.postPagesList}>
      {postPages.map((page, index) => {
        const pageKey = page.id ?? `${currentPost?.id ?? "post"}-page-${index}`;
        const isPageActive = isActivePage(page, index);
        const pageClassName = [
          styles.postDetailItem,
          isPageActive ? styles.activeMediaItem : "",
          isPageActive ? styles.postPageActive : "",
        ]
          .filter(Boolean)
          .join(" ");

        return (
          <div
            key={pageKey}
            className={pageClassName}
            ref={isPageActive ? setActiveItemRef : null}
          >
            {renderMiniHeader(page, {
              pageLabel: resolvedShowPageLabel ? `Página ${index + 2}` : null,
              showActions: false,
              entryIndex: index,
              hideTimestampDivider: true,
              resolvedShowReputationRow: false,
              showMenu: false,
            })}
          </div>
        );
      })}
    </div>
  );
}
