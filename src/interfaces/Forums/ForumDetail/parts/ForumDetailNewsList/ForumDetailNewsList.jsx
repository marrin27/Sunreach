import { formatNumber } from "../../../../../shared/utils/numbers";
import { useI18n } from "../../../../../shared/contexts/I18nContext";
import styles from "./ForumDetailNewsList.module.css";

export function ForumDetailNewsList({ items, isCurrentUserMember, onSelectItem }) {
  const { t } = useI18n();
  return (
    <ul className={styles.newsList}>
      {items.map((item) => {
        const isRestricted = item.forumOnly && !isCurrentUserMember;
        return (
          <li key={item.id}>
            <button
              type="button"
              className={styles.newsItemButton}
              onClick={() => onSelectItem?.(item)}
              data-restricted={isRestricted ? "true" : "false"}
            >
              <div className={styles.newsItem}>
                <span className={styles.newsTitle}>{item.title}</span>
                <span className={styles.newsCount}>
                  {t("forums.newsCount", { count: formatNumber(item.newsCount) }, "{{count}} noticias")} · {item.relativeDateLabel}
                </span>
              </div>
            </button>
          </li>
        );
      })}
    </ul>
  );
}
