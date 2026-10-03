import styles from "./PostDetailPagesList.module.css";

/**
 * Renders additional pages for multi-page posts inside the detail panel.
 *
 * Each row is composed by the caller's `renderMiniHeader`, which owns the page
 * ordinal rule through `resolvePageMeta`. Page rows deliberately suppress the
 * options menu: the menu acts on the whole post, not on one page of it.
 *
 * @param {Object} props
 * @returns {JSX.Element|null}
 */
export default function PostDetailPagesList({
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
              // Extra pages are numbered from 2: the primary row is page 1.
              ordinal: index + 2,
              entryIndex: index,
              showPageLabel: resolvedShowPageLabel,
              showActions: false,
              showReputation: false,
              showMenu: false,
            })}
          </div>
        );
      })}
    </div>
  );
}
