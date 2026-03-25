import styles from "../../FeedDetailPanel.module.css";

export default function FeedDetailPagesList({
  newsPages,
  currentNews,
  isActivePage,
  setActiveItemRef,
  renderMiniHeader,
  resolvedShowPageLabel,
}) {
  if (!newsPages.length) {
    return null;
  }

  return (
    <div className={styles.newsPagesList}>
      {newsPages.map((page, index) => {
        const pageKey = page.id ?? `${currentNews?.id ?? "news"}-page-${index}`;
        const isPageActive = isActivePage(page, index);
        const pageClassName = [
          styles.newsDetailItem,
          isPageActive ? styles.activeMediaItem : "",
          isPageActive ? styles.newsPageActive : "",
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
