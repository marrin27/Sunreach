/**
 * @file Ruta de aplicación para HomePage.
 */
import HomePage from "@/interfaces/Home";
import ScopedPageRoute from "@/application/state/createScopedPageRoute";
import usePageMemory from "@/application/state/usePageMemory";
import { normalizeHomeFeedTab } from "@/application/navigation/tabs/homeFeedTabs";
import { HOME_PATH } from "@/application/navigation/paths";

export function HomePageRouteView({ pathname, tab }) {
  const { memory } = usePageMemory("home", {});
  const resolvedFeedTab = normalizeHomeFeedTab(tab ?? memory.activeFeedTab ?? "following");

  return (
    <ScopedPageRoute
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

export function HomePageRouteStandalone({ pathname = HOME_PATH, tab } = {}) {
  return <HomePageRouteView pathname={pathname} tab={tab} />;
}

export default function HomePageRoute() {
  return <HomePageRouteStandalone />;
}
