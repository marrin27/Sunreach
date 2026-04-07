/**
 * @file Ruta de aplicación para HomePage.
 */
import HomePage from "../../interfaces/Home";
import ScopedPageRoute from "../state/createScopedPageRoute";
import usePageMemory from "../state/usePageMemory";
import { useLocation, useParams } from "react-router-dom";
import { normalizeHomeFeedTab } from "../../shared/navigation/homeFeedTabs";
import useLegacyRouteHandoff from "../routes/useLegacyRouteHandoff";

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

export function HomePageRouteStandalone({ pathname = "/home", tab } = {}) {
  return <HomePageRouteView pathname={pathname} tab={tab} />;
}

export default function HomePageRoute() {
  const location = useLocation();
  const { tab } = useParams();
  const { shouldRenderLegacy } = useLegacyRouteHandoff({
    pathname: location.pathname,
    search: location.search,
    enabled: location.pathname === "/home" && !tab,
  });

  if (!shouldRenderLegacy) {
    return null;
  }

  return <HomePageRouteView pathname={location.pathname} tab={tab} />;
}
