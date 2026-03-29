import { formatNumber } from "../../../../../shared/utils/numbers";
import styles from "./ForumDetailCommunicationList.module.css";

export function ForumDetailCommunicationList({ items, onSelectItem }) {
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
                {formatNumber(item.opinionCount)} comunicaciones · {item.relativeDateLabel}
              </span>
            </div>
          </button>
        </li>
      ))}
    </ul>
  );
}
