import { useCallback } from "react";

/**
 * Owns Home post-tab orchestration: tab selection, subscription toggling,
 * route sync, and view-memory persistence.
 *
 * This is the single place where three concerns meet:
 *   1. Domain state  - active post tab / active subscription id
 *   2. View memory    - rememberHomeState snapshot so returning restores the tab
 *   3. Routing        - navigate to the tab's canonical path
 *
 * Keeping them together in one hook means the controller stays a thin
 * composer and each concern can be tested in isolation.
 *
 * @param {object} params
 * @param {object} params.postState Home post state returned by useHomePostState.
 * @param {Function} params.rememberHomeState View-memory snapshot callback.
 * @param {Function} params.navigate App navigation callback.
 * @param {Function} params.buildHomePostPath Builds the route path for a tab.
 * @returns {object} Tab and subscription handlers.
 */
export default function useHomePostTabState({
  postState,
  rememberHomeState,
  navigate,
  buildHomePostPath,
}) {
  const {
    activePostTab,
    setActivePostTab,
    setActiveSubscriptionId,
  } = postState;

  const handleToggleSubscription = useCallback(
    (subscriptionId) => {
      setActiveSubscriptionId((current) =>
        current === subscriptionId ? null : subscriptionId
      );
    },
    [setActiveSubscriptionId]
  );

  const handleSelectPostTab = useCallback(
    (tabId) => {
      if (!tabId || tabId === activePostTab) {
        return;
      }

      setActivePostTab(tabId);
      rememberHomeState({ activePostTab: tabId }, { markRemembered: true });
      navigate(buildHomePostPath(tabId));
    },
    [activePostTab, setActivePostTab, buildHomePostPath, navigate, rememberHomeState]
  );

  return {
    handleToggleSubscription,
    handleSelectPostTab,
  };
}