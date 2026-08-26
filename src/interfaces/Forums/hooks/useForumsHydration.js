import { useEffect } from "react";

/**
 * Rehydrates Forums route-controlled state when the route identity changes.
 *
 * This hook intentionally guards hydration with refs so local tab/detail state
 * is not overwritten by unstable props during intermediate renders.
 *
 * @param {Object} config - Hydration dependencies.
 * @param {string} config.routeIdentity - Stable route identity key.
 * @param {string|null} config.resolvedInitialSelectedOpinionId - Initial opinion id.
 * @param {string|null} config.resolvedInitialSelectedNewsId - Initial news id.
 * @param {Function} config.setSelectedOpinionId - Selected opinion setter.
 * @param {Function} config.setSelectedNewsId - Selected news setter.
 * @param {React.MutableRefObject<string|null>} config.hydratedRouteRef - Detail hydration guard.
 * @param {string} config.resolvedInitialActiveTab - Initial overview tab.
 * @param {string|null} config.resolvedInitialActiveForumId - Initial active forum id.
 * @param {Function} config.normalizeForumsOverviewTab - Overview tab normalizer.
 * @param {React.MutableRefObject<string|null>} config.hydratedTabRef - Tab hydration guard.
 * @param {Function} config.setActiveTab - Active tab setter.
 * @param {Function} config.setActiveForumId - Active forum setter.
 * @param {string} config.resolvedInitialActiveTopicFilter - Initial topic filter id.
 * @param {Function} config.setActiveTopicFilter - Topic filter setter.
 * @param {Function} config.onHydrationDebug - Optional debug logger.
 * @returns {void}
 */
export default function useForumsHydration({
  routeIdentity,
  resolvedInitialSelectedOpinionId,
  resolvedInitialSelectedNewsId,
  setSelectedOpinionId,
  setSelectedNewsId,
  hydratedRouteRef,
  resolvedInitialActiveTab,
  resolvedInitialActiveForumId,
  normalizeForumsOverviewTab,
  hydratedTabRef,
  setActiveTab,
  setActiveForumId,
  resolvedInitialActiveTopicFilter,
  setActiveTopicFilter,
  onHydrationDebug,
}) {
  useEffect(() => {
    if (hydratedRouteRef.current === routeIdentity) {
      return;
    }

    hydratedRouteRef.current = routeIdentity;
    setSelectedOpinionId(resolvedInitialSelectedOpinionId ?? null);
    setSelectedNewsId(resolvedInitialSelectedNewsId ?? null);
  }, [
    hydratedRouteRef,
    resolvedInitialSelectedOpinionId,
    resolvedInitialSelectedNewsId,
    routeIdentity,
    setSelectedOpinionId,
    setSelectedNewsId,
  ]);

  useEffect(() => {
    const nextTab = normalizeForumsOverviewTab(resolvedInitialActiveTab);
    onHydrationDebug?.("hydrateTab:effect", {
      routeIdentity,
      initialActiveTab: resolvedInitialActiveTab,
      nextTab,
      initialActiveForumId: resolvedInitialActiveForumId,
      hydratedTabRoute: hydratedTabRef.current,
    });

    if (hydratedTabRef.current === routeIdentity) {
      onHydrationDebug?.("hydrateTab:skip-same-route", { routeIdentity });
      return;
    }

    hydratedTabRef.current = routeIdentity;
    setActiveTab(nextTab);
    setActiveForumId(resolvedInitialActiveForumId ?? null);
    setActiveTopicFilter(resolvedInitialActiveTopicFilter ?? "for-you");

    onHydrationDebug?.("hydrateTab:applied", {
      routeIdentity,
      appliedTab: nextTab,
      appliedForumId: resolvedInitialActiveForumId ?? null,
    });
  }, [
    hydratedTabRef,
    normalizeForumsOverviewTab,
    onHydrationDebug,
    resolvedInitialActiveForumId,
    resolvedInitialActiveTab,
    resolvedInitialActiveTopicFilter,
    routeIdentity,
    setActiveForumId,
    setActiveTab,
    setActiveTopicFilter,
  ]);
}
