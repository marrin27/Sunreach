/**
 * @file Application route for HomePage.
 */
import HomePage from "@/interfaces/Home";
import ScopedViewRoute from "@/application/state/ScopedViewRoute";
import usePageMemory from "@/application/state/usePageMemory";
import { normalizeHomePostTab } from "@/application/routing/tabs/homePostTabs";
import { HOME_PATH } from "@/application/routing/paths";

import { useClientLocation } from "@/application/routing/clientNavigation";

export function HomeViewRouteView({ pathname: _pathname, tab }) {
  const location = useClientLocation();
  const searchParams = new URLSearchParams(location.search || "");
  const shouldOpenComposer = searchParams.get("compose") === "1";
  const { memory } = usePageMemory("home", {});
  const resolvedPostTab = normalizeHomePostTab(tab ?? memory.activePostTab ?? "following");

  return (
    <ScopedViewRoute
      component={HomePage}
      pageKey="home"
      // The tab is not part of the key: switching Home tabs must not remount Home.
      providerKey={() => "home"}
scope={{
        routeKey: `home:${resolvedPostTab}`,
        initialActivePostTab: resolvedPostTab,
      }}
      routeProps={{ shouldOpenComposer }}
    />
  );
}

/**
 * Exported frontend helper for HomeViewRouteStandalone.
 * @returns {*} Module-specific result.
 */
export function HomeViewRouteStandalone({ pathname = HOME_PATH, tab } = {}) {
  return <HomeViewRouteView pathname={pathname} tab={tab} />;
}

/**
 * Exported frontend helper for HomeRoute.
 * @returns {*} Module-specific result.
 */
export default function HomeRoute() {
  return <HomeViewRouteStandalone />;
}
