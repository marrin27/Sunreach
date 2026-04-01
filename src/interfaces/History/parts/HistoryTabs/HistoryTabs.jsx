import styles from "./HistoryTabs.module.css";
import { useI18n } from "../../../../shared/contexts/I18nContext";

export default function HistoryTabs({ tabs, activeTab, onTabChange }) {
  const { t } = useI18n();
  return (
    <div className={styles.historySticky}>
      <div className={styles.historyTablist} role="tablist" aria-label={t("history.categoryTabsLabel", {}, "Categorías del historial")}>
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
