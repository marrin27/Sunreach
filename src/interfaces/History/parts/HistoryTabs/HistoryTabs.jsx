import styles from "./HistoryTabs.module.css";
import { useI18n } from "../../../../contexts/I18nContext";

/**
 * Sticky tablist for History categories.
 *
 * @param {Object} props - Tab props.
 * @param {Array<{id: string, label: string}>} props.tabs - Hydrated tab labels.
 * @param {string} props.activeTab - Active tab id.
 * @param {Function} props.onTabChange - Tab change callback.
 * @returns {import("react").ReactElement} Accessible History tabs.
 */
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
