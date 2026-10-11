import { useEffect } from "react";

/**
 * Rehydrates Forums route-controlled state when the route identity changes.
 *
 * This hook intentionally guards hydration with refs so local tab/detail state
 * is not overwritten by unstable props during intermediate renders.
 * No longer hydrates local detail selection (routed-only detail opens).
 *
 * @param {Object} config - Hydration dependencies.
 * @param {string} config.routeIdentity - Stable route identity key.
 * @param {string} config.resolvedInitialActiveTab - Initial overview tab.
 * @param {string|null} config.resolvedInitialActiveForumId - Initial active forum id.
 * @param {Function} config.normalizeForumsOverviewTab - Overview tab normalizer.
 * @param {React.MutableRefObject<string|null>} config.hydratedTabRef - Tab hydration guard.
 * @param {Function} config.setActiveTab - Active tab setter.
 * @param {Function} config.setActiveForumId - Active forum setter.
 * @param {string} config.resolvedInitialActiveTopicFilter - Initial topic filter id.
 * @param {Function} config.setActiveTopicFilter - Topic filter setter.
 * @returns {void}
 */
export default function useForumsHydration({
  routeIdentity,
  resolvedInitialActiveTab,
  resolvedInitialActiveForumId,
  normalizeForumsOverviewTab,
  hydratedTabRef,
  setActiveTab,
  setActiveForumId,
  resolvedInitialActiveTopicFilter,
  setActiveTopicFilter,
}) {
  useEffect(() => {
    const nextTab = normalizeForumsOverviewTab(resolvedInitialActiveTab);

    if (hydratedTabRef.current === routeIdentity) {
      return;
    }

    hydratedTabRef.current = routeIdentity;
    setActiveTab(nextTab);
    setActiveForumId(resolvedInitialActiveForumId ?? null);
    setActiveTopicFilter(resolvedInitialActiveTopicFilter ?? "for-you");
  }, [
    hydratedTabRef,
    normalizeForumsOverviewTab,
    resolvedInitialActiveForumId,
    resolvedInitialActiveTab,
    resolvedInitialActiveTopicFilter,
    routeIdentity,
    setActiveForumId,
    setActiveTab,
    setActiveTopicFilter,
  ]);
}