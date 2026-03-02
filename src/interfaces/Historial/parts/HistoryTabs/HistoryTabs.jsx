import styles from "./HistoryTabs.module.css";

export default function HistoryTabs({ tabs, activeTab, onTabChange }) {
  return (
    <div className={styles.historySticky}>
      <div className={styles.historyTablist} role="tablist" aria-label="Categorías del historial">
        {tabs.map((tab) => {
          const isActive = activeTab === tab.id;

          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              aria-controls={`history-panel-${tab.id}`}
              className={`${styles.historyTabButton} ${
                isActive ? styles.historyTabButtonActive : ""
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
