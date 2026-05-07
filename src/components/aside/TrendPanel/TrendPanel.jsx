import styles from "./TrendPanel.module.css";
import { useI18n } from "../../../contexts/I18nContext";

/**
 * Compact reusable trends panel for aside rails.
 *
 * Mirrors the Home module structure so interfaces can share the same aside
 * styling without duplicating trend markup.
 */
export default function TrendPanel({
  title,
  titleId,
  items = [],
  actionLabel,
  actionIcon = "fa-solid fa-arrow-up-right-from-square",
  onAction,
  className = "",
  ariaLabel,
}) {
  const { t } = useI18n();
  const resolvedActionLabel = actionLabel ?? t("aside.trendAction");
  const sectionClassName = [styles.trendPanel, className].filter(Boolean).join(" ");
  const resolvedAriaLabel = titleId ? undefined : ariaLabel ?? title;
  const resolvedTitleId = titleId || undefined;
  const hasAction = Boolean(onAction);
  const safeItems = Array.isArray(items) ? items : [];

  return (
    <section
      className={sectionClassName}
      aria-labelledby={resolvedTitleId}
      aria-label={resolvedAriaLabel}
    >
      <div className={styles.trendPanelHeader}>
        <h2 id={resolvedTitleId} className={styles.trendTitle}>
          {title}
        </h2>
        {hasAction ? (
          <button type="button" className={styles.trendAction} onClick={onAction}>
            {resolvedActionLabel}
            {actionIcon ? <i className={actionIcon} aria-hidden="true"></i> : null}
          </button>
        ) : null}
      </div>
      <ol className={styles.trendList}>
        {safeItems.length > 0 ? (
          safeItems.map((trend) => (
            <li key={trend.id} className={styles.trendItem}>
              <span className={styles.trendTopic}>{trend.topic}</span>
              {trend.meta ? <span className={styles.trendMeta}>{trend.meta}</span> : null}
            </li>
          ))
        ) : (
          <li className={styles.trendItem}>
            <span className={styles.trendTopic}>{t("aside.noTrends")}</span>
          </li>
        )}
      </ol>
    </section>
  );
}
