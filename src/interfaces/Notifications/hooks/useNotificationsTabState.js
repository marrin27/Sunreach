import { useCallback } from "react";

/**
 * Owns Notifications tab orchestration: tab selection, view-memory
 * persistence, and route sync.
 *
 * This is the single place where those three concerns meet for the
 * Notifications overview. Notification detail actions (open/close) stay in
 * `useNotificationsDetailActions`, which only touches post-detail routing
 * and the list snapshot — it never decides which *overview tab* the user is
 * on.
 *
 * @param {object} params
 * @param {Function} params.setActiveTab Active tab setter.
 * @param {Function} params.rememberNotificationsState Persists Notifications state.
 * @param {Function} params.onTabRouteChange Tab route callback.
 * @param {Function} params.onTabChange Legacy tab change callback.
 * @param {string} params.activeTab Current active tab.
 * @returns {object} Tab orchestration handler.
 */
export default function useNotificationsTabState({
  setActiveTab,
  rememberNotificationsState,
  onTabRouteChange,
  onTabChange,
  activeTab,
}) {
  const handleTabRouteChange = useCallback(
    (tabId) => {
      if (tabId === activeTab) {
        return;
      }

      setActiveTab(tabId);
      rememberNotificationsState({ activeTab: tabId }, { markRemembered: true });
      onTabChange?.(tabId);
      onTabRouteChange?.(tabId);
    },
    [activeTab, onTabChange, onTabRouteChange, rememberNotificationsState, setActiveTab]
  );

  return {
    handleTabRouteChange,
  };
}