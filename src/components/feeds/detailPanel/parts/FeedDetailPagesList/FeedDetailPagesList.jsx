import styles from "./FeedDetailPagesList.module.css";

/**
 * Renders additional pages for multi-page news inside the detail panel.
 *
 * Each page is rendered through the same compact header factory as the primary
 * news so media selection and profile behavior stay consistent.
 *
 * @param {Object} props
 * @returns {JSX.Element|null}
 */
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
