/**
 * @file Ruta de aplicación para HomePage.
 */
import HomePage from "../../interfaces/Home";
import ScopedPageRoute from "../state/createScopedPageRoute";
import usePageMemory from "../state/usePageMemory";
import { useLocation, useParams } from "react-router-dom";

function normalizeHomeTab(tabId) {
  return tabId === "foros" || tabId === "siguiendo" ? tabId : "siguiendo";
}

export default function HomePageRoute() {
  const location = useLocation();
  const { tab } = useParams();
  const { memory } = usePageMemory("home", {});
  const resolvedFeedTab = normalizeHomeTab(tab ?? memory.activeFeedTab ?? "siguiendo");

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
