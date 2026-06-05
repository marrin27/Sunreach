/**
 * @file Application route for HomePage.
 */
import HomePage from "@/interfaces/Home";
import ScopedViewRoute from "@/application/state/ScopedViewRoute";
import usePageMemory from "@/application/state/usePageMemory";
import { normalizeHomeFeedTab } from "@/application/navigation/tabs/homeFeedTabs";
import { HOME_PATH } from "@/application/navigation/paths";

export function HomeViewRouteView({ pathname, tab }) {
  const { memory } = usePageMemory("home", {});
  const resolvedFeedTab = normalizeHomeFeedTab(tab ?? memory.activeFeedTab ?? "following");

  return (
    <ScopedViewRoute
      component={HomePage}
      pageKey="home"
      providerKey={() => pathname}
      scope={{
        routeKey: `home:${resolvedFeedTab}`,
        initialActiveFeedTab: resolvedFeedTab,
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
