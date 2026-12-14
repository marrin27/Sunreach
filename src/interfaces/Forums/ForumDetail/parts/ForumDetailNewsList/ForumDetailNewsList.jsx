import { formatNumber } from "@/utils/numbers";
import { useI18n } from "@/i18n/I18nContext";
import styles from "./ForumDetailNewsList.module.css";

/**
 * Renders grouped forum news collections.
 *
 * Restricted rows are marked for styling when the current user is not a member,
 * but selection remains delegated to the controller so permission handling stays
 * centralized.
 *
 * @param {Object} props - List props.
 * @param {Array<Object>} props.items - Grouped news entries.
 * @param {boolean} props.isCurrentUserMember - Whether the current user belongs to the forum.
 * @param {Function} props.onSelectItem - Selection callback.
 * @returns {import("react").ReactElement} Forum news group list.
 */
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
                  {t("forums.newsCount", { count: formatNumber(item.newsCount), pluralCount: Number(item.newsCount) }, "{{count}} news")} · {item.relativeDateLabel}
                </span>
              </div>
            </button>
          </li>
        );
      })}
    </ul>
  );
}
