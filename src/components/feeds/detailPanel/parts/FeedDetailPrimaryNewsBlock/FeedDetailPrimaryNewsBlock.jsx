import styles from "./FeedDetailPrimaryNewsBlock.module.css";
import { useI18n } from "@/i18n/I18nContext";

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
  const { t } = useI18n();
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
        pageLabel: resolvedShowPageLabel ? t("feed.pageNumber", { number: 1 }, "Page {{number}}") : null,
        showActions: mergedContentComponentProps?.showActions,
      })}
    </div>
  );
}
