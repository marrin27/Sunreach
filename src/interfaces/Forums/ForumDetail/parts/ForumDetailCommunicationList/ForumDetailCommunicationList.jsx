import { formatNumber } from "@/utils/numbers";
import { useI18n } from "@/i18n/I18nContext";
import styles from "./ForumDetailCommunicationList.module.css";

/**
 * Renders grouped communication threads for a forum.
 *
 * @param {Object} props - List props.
 * @param {Array<Object>} props.items - Grouped communication entries.
 * @param {Function} props.onSelectItem - Opens a grouped communication panel.
 * @returns {import("react").ReactElement} Forum communication list.
 */
export function ForumDetailCommunicationList({ items, onSelectItem }) {
  const { t } = useI18n();
  return (
    <ul className={styles.newsList}>
      {items.map((item) => (
        <li key={item.id}>
          <button
            type="button"
            className={styles.newsItemButton}
            onClick={() => onSelectItem?.(item.id)}
          >
            <div className={styles.newsItem}>
              <span className={styles.newsTitle}>{item.title}</span>
              <span className={styles.newsCount}>
                {t("forums.communicationCount", { count: formatNumber(item.opinionCount), pluralCount: Number(item.opinionCount) }, "{{count}} communications")} · {item.relativeDateLabel}
              </span>
            </div>
          </button>
        </li>
      ))}
    </ul>
  );
}
