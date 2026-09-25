/**
 * @file Application route for HomePage.
 */
import HomePage from "@/interfaces/Home";
import ScopedViewRoute from "@/application/state/ScopedViewRoute";
import usePageMemory from "@/application/state/usePageMemory";
import { normalizeHomePostTab } from "@/application/routing/tabs/homePostTabs";
import { HOME_PATH } from "@/application/routing/paths";

export function HomeViewRouteView({ pathname, tab }) {
  const { memory } = usePageMemory("home", {});
  const resolvedPostTab = normalizeHomePostTab(tab ?? memory.activePostTab ?? "following");

  return (
    <ScopedViewRoute
      component={HomePage}
      pageKey="home"
      providerKey={() => pathname}
      scope={{
        routeKey: `home:${resolvedPostTab}`,
        initialActivePostTab: resolvedPostTab,
        initialSelectedNewsId: null,
        initialSelectedOpinionId: null,
      }}
    />
  );
}

export function HomeViewRouteStandalone({ pathname = HOME_PATH, tab } = {}) {
  return <HomeViewRouteView pathname={pathname} tab={tab} />;
}

export default function HomeRoute() {
  return <HomeViewRouteStandalone />;
}
