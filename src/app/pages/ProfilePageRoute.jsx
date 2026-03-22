/**
 * @file Ruta de aplicación para ProfilePage.
 */
import { useLocation, useParams } from "react-router-dom";
import ProfilePage from "../../interfaces/Profile";
import ScopedPageRoute from "../state/createScopedPageRoute";
import usePageMemory from "../state/usePageMemory";
import NotFoundPage from "../../interfaces/NotFound";

function logProfileRouteDebug() {}

export default function ProfilePageRoute() {
  const { handle, tab } = useParams();
  const location = useLocation();
  const rawHandle = decodeURIComponent(handle ?? "");
  const decodedHandle = rawHandle.replace(/^@+/, "");
  const normalizedHandle = decodedHandle ? `@${decodedHandle}` : "@";
  const { memory } = usePageMemory(`profile:${normalizedHandle}`, {});

  logProfileRouteDebug("render", {
    handle,
    tab,
    rawHandle,
    normalizedHandle,
    isValidProfileRoute: rawHandle.startsWith("@"),
  });

  if (!rawHandle.startsWith("@")) {
    return <NotFoundPage />;
  }

  return (
    <ScopedPageRoute
      component={ProfilePage}
      pageKey={`profile:${normalizedHandle}`}
      scope={{
        routeKey: `profile:${normalizedHandle}`,
        initialActiveTab: tab ?? memory.activeTab,
      }}
      getPageProps={() => ({
        profileHandle: normalizedHandle,
        fallbackProfile: null,
        showProfileBackButton: location.state?.profileEntryPoint !== "sidebar-menu",
      })}
    />
  );
}
