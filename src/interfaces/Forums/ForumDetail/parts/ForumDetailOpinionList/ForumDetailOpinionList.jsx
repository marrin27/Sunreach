import { formatNumber } from "@/utils/numbers";
import { useI18n } from "@/i18n/I18nContext";
import styles from "./ForumDetailOpinionList.module.css";

/**
 * Renders grouped forum opinion collections.
 *
 * @param {Object} props - List props.
 * @param {Array<Object>} props.items - Grouped opinion entries.
 * @param {boolean} props.isCurrentUserMember - Whether the current user belongs to the forum.
 * @param {Function} props.onSelectItem - Selection callback.
 * @returns {import("react").ReactElement} Forum opinion group list.
 */
export function ForumDetailOpinionList({ items, isCurrentUserMember, onSelectItem }) {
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
              onClick={() => onSelectItem?.(item.id)}
              data-restricted={isRestricted ? "true" : "false"}
            >
              <div className={styles.newsItem}>
                <span className={styles.newsTitle}>{item.title}</span>
                <span className={styles.newsCount}>
                  {t("forums.opinionCount", { count: formatNumber(item.opinionCount), pluralCount: Number(item.opinionCount) }, "{{count}} opinions")} · {item.relativeDateLabel}
                </span>
              </div>
            </button>
          </li>
        );
      })}
    </ul>
  );
}
