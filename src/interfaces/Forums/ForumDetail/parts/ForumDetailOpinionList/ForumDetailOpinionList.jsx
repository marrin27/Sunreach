import { formatNumber } from "../../../../../shared/utils/numbers";
import styles from "./ForumDetailOpinionList.module.css";

export function ForumDetailOpinionList({ items, isCurrentUserMember, onSelectItem }) {
  return (
    <ul className={styles.newsList}>
      {items.map((item) => {
        const isRestricted = item.forumOnly && !isCurrentUserMember;
        return (
          <li key={item.id}>
            <button
              type="button"
              className={styles.newsItemButton}
              onClick={() => onSelectItem?.(item.id)}
              data-restricted={isRestricted ? "true" : "false"}
            >
              <div className={styles.newsItem}>
                <span className={styles.newsTitle}>{item.title}</span>
                <span className={styles.newsCount}>
                  {formatNumber(item.opinionCount)} opiniones · {item.relativeDateLabel}
                </span>
              </div>
            </button>
          </li>
        );
      })}
    </ul>
  );
}
