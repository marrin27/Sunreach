/**
 * @file Ruta de aplicación para HomePage.
 */
import HomePage from "../../interfaces/Home";
import ScopedPageRoute from "../state/createScopedPageRoute";
import usePageMemory from "../state/usePageMemory";
import { normalizeHomeFeedTab } from "../../shared/navigation/homeFeedTabs";
import useLegacyRouteHandoff from "../routes/useLegacyRouteHandoff";

export function HomePageRouteView({ pathname, tab }) {
export function HomePageRouteView({ pathname, tab }) {
  const { memory } = usePageMemory("home", {});
  const resolvedFeedTab = normalizeHomeFeedTab(tab ?? memory.activeFeedTab ?? "following");

  return (
    <ScopedPageRoute
      component={HomePage}
      pageKey="home"
      providerKey={() => pathname}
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

export function HomePageRouteStandalone({ pathname = "/home", tab } = {}) {
  return <HomePageRouteView pathname={pathname} tab={tab} />;
}

export default function HomePageRoute() {
  return <HomePageRouteStandalone />;
}
