/**
 * @file Ruta de aplicación para HomePage.
 */
import HomePage from "../../interfaces/Home";
import ScopedPageRoute from "../state/createScopedPageRoute";
import usePageMemory from "../state/usePageMemory";
import { useLocation, useParams } from "react-router-dom";
import { normalizeHomeFeedTab } from "../../shared/navigation/homeFeedTabs";

export default function HomePageRoute() {
  const location = useLocation();
  const { tab } = useParams();
  const { memory } = usePageMemory("home", {});
  const resolvedFeedTab = normalizeHomeFeedTab(tab ?? memory.activeFeedTab ?? "following");

  return (
    <ScopedPageRoute
      component={HomePage}
      pageKey="home"
      providerKey={() => location.pathname}
      scope={{
        routeKey: `home:${resolvedFeedTab}`,
        initialActiveFeedTab: resolvedFeedTab,
        initialSelectedNewsId: null,
        initialSelectedOpinionId: null,
      }}
    />
  );
}
