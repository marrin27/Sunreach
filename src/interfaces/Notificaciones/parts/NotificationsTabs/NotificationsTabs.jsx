import styles from "./NotificationsTabs.module.css";

export default function NotificationsTabs({ tabs, activeTab, onTabChange }) {
  return (
    <div className={styles.notificationsSticky}>
      <div
        className={styles.notificationsTablist}
        role="tablist"
        aria-label="Categorías de notificaciones"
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
