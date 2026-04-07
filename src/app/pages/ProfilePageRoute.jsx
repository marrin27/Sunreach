/**
 * @file Ruta de aplicación para ProfilePage.
 */
import { useEffect, useMemo } from "react";
import { useLocation, useParams } from "react-router-dom";
import ProfilePage from "../../interfaces/Profile";
import ScopedPageRoute from "../state/createScopedPageRoute";
import usePageMemory from "../state/usePageMemory";
import NotFoundPage from "../../interfaces/NotFound";
import {
  buildLegacyBridgePath,
  readNavigationContext,
  shouldBypassLegacyBridge,
} from "../../shared/navigation/nextNavigationContract";

function logProfileRouteDebug() {}

export default function ProfilePageRoute() {
  const { handle, tab } = useParams();
  const location = useLocation();
  const rawHandle = decodeURIComponent(handle ?? "");
  const decodedHandle = rawHandle.replace(/^@+/, "");
  const normalizedHandle = decodedHandle ? `@${decodedHandle}` : "@";
  const { memory } = usePageMemory(`profile:${normalizedHandle}`, {});
  const navigationContext = readNavigationContext({ search: location.search ?? "", state: location.state ?? null });
  const bypassLegacyBridge = useMemo(() => shouldBypassLegacyBridge(location.search), [location.search]);

  useEffect(() => {
    if (bypassLegacyBridge) return;
    if (typeof window === "undefined") return;

    const currentPath = `${location.pathname}${location.search ?? ""}`;
    window.location.assign(buildLegacyBridgePath(currentPath));
  }, [bypassLegacyBridge, location.pathname, location.search]);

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

  if (!bypassLegacyBridge) {
    return null;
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
        showProfileBackButton: location.state?.profileEntryPoint !== "sidebar-menu" || Boolean(navigationContext.returnTo),
      })}
    />
  );
}
