import styles from "./NotificationsTabs.module.css";
import { useI18n } from "../../../../contexts/I18nContext";

/**
 * Sticky tablist for notification categories.
 *
 * @param {Object} props - Tab props.
 * @param {Array<{id: string, label: string}>} props.tabs - Hydrated tab labels.
 * @param {string} props.activeTab - Active tab id.
 * @param {Function} props.onTabChange - Tab change callback.
 * @returns {import("react").ReactElement} Accessible notification tabs.
 */
export default function NotificationsTabs({ tabs, activeTab, onTabChange }) {
  const { t } = useI18n();
  return (
    <div className={styles.notificationsSticky}>
      <div
        className={styles.notificationsTablist}
        role="tablist"
        aria-label={t("notifications.categoryTabsLabel", {}, "Categorías de notificaciones")}
      >
        {tabs.map((tab) => {
          const isActive = activeTab === tab.id;

          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              aria-controls={`notifications-panel-${tab.id}`}
              className={`${styles.notificationsTabButton} ${
                isActive ? styles.notificationsTabButtonActive : ""
              }`.trim()}
              onClick={() => onTabChange(tab.id)}
            >
              {tab.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}
