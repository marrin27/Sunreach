import { formatNumber } from "../../../../../shared/utils/numbers";
import { useI18n } from "../../../../../shared/contexts/I18nContext";
import styles from "./ForumDetailCommunicationList.module.css";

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
                {t("forums.communicationCount", { count: formatNumber(item.opinionCount) }, "{{count}} comunicaciones")} · {item.relativeDateLabel}
              </span>
            </div>
          </button>
        </li>
      ))}
    </ul>
  );
}
