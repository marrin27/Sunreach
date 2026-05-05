import { useEffect } from "react";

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
    setActiveTopicFilter(resolvedInitialActiveTopicFilter ?? "para-ti");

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
