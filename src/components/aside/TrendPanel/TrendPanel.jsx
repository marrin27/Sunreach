import styles from "./TrendPanel.module.css";
import { useI18n } from "../../../shared/contexts/I18nContext";

/**
 * Panel compacto de tendencias reutilizable para los laterales.
 * Replica la estructura del módulo de Inicio y permite compartir
 * los mismos estilos entre interfaces sin duplicar código.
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
  const resolvedActionLabel = actionLabel ?? t("aside.trendAction", {}, "Ver más");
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
            <span className={styles.trendTopic}>{t("aside.noTrends", {}, "Sin tendencias disponibles")}</span>
          </li>
        )}
      </ol>
    </section>
  );
}
