/**
 * @file Ruta de aplicación para HomePage.
 */
import HomePage from "../../interfaces/Home";
import ScopedPageRoute from "../state/createScopedPageRoute";
import usePageMemory from "../state/usePageMemory";
import { useLocation } from "react-router-dom";

export default function HomePageRoute() {
  const location = useLocation();
  const { memory } = usePageMemory("home", {});
  const searchParams = new URLSearchParams(location.search);
  const routeFeed = searchParams.get("feed") ?? undefined;
  const resolvedFeedTab = routeFeed ?? memory.activeFeedTab ?? "suscripciones";

  return (
    <ScopedPageRoute
      component={HomePage}
      pageKey="home"
      scope={{
        routeKey: `home:${resolvedFeedTab}`,
        initialActiveFeedTab: resolvedFeedTab,
        initialSelectedNewsId: null,
        initialSelectedOpinionId: null,
      }}
    />
  );
}
