import styles from "./NotificationsTabs.module.css";
import { useI18n } from "../../../../shared/contexts/I18nContext";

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
