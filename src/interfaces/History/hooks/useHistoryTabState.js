import { useCallback } from "react";

/**
 * Owns History tab orchestration: tab selection, route sync, and scroll reset.
 *
 * This is the single place where those three concerns meet for the History
 * overview. Shell navigation (add-news, logout, profile, search) is delegated
 * to `useViewNavigationActions`; this hook only decides *which* tab is active
 * and where the user goes.
 *
 * @param {object} params
 * @param {Function} params.setActiveTab Active tab setter.
 * @param {Function} params.onNavigatePath Path navigation callback.
 * @param {Function} params.buildHistoryTabPath Builds the route path for a tab.
 * @param {Function} params.normalizeHistoryTab Normalizes a tab id to a route id.
 * @param {import("react").RefObject<HTMLElement>} params.scrollContainerRef
 * @param {string} params.activeTab Current active tab.
 * @returns {object} Tab orchestration handler.
 */
export default function useHistoryTabState({
  setActiveTab,
  onNavigatePath,
  buildHistoryTabPath,
  normalizeHistoryTab,
  scrollContainerRef,
  activeTab,
}) {
  const handleTabChange = useCallback(
    (tabId) => {
      if (tabId === activeTab) {
        return;
      }

      const nextTabId = normalizeHistoryTab(tabId);
      setActiveTab(nextTabId);
      onNavigatePath?.(buildHistoryTabPath(nextTabId));

      const node = scrollContainerRef.current;
      if (node) {
        const previousBehavior = node.style.scrollBehavior;
        node.style.scrollBehavior = "auto";
        node.scrollTop = 0;
        node.style.scrollBehavior = previousBehavior;
      }
    },
    [activeTab, buildHistoryTabPath, normalizeHistoryTab, onNavigatePath, scrollContainerRef, setActiveTab]
  );

  return {
    handleTabChange,
  };
}