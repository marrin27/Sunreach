import { Navigate } from "react-router-dom";
import { useClientLocation, useClientNavigate, useClientParams } from "@/application/routing/clientNavigation";
import BrowserRouteHost from "@/application/appShell/BrowserRouteHost";
import { ROUTE_PATHS } from "@/application/routing/paths";
import { buildForumPath } from "@/application/routing/viewPaths";
import { ForumsViewRouteStandalone } from "@/application/routes/ForumsRoute";
import { resolveScopeContext } from "@/application/navigation/bridges/scope/scopedRouteUtils";

function useCurrentRoute() {
  const location = useClientLocation();
  return {
    pathname: location.pathname,
    searchWithPrefix: location.search,
  };
}

/**
 * Exported frontend helper for ForumsRoute.
 * @returns {*} Module-specific result.
 */
export default function ForumsRoute({ mode }) {
  const navigate = useClientNavigate();
  const route = useCurrentRoute();
  const params = useClientParams();
  const scopeContext = params.forumId ? resolveScopeContext(params.forumId, "forum") : null;

  if (params.forumId && !scopeContext) {
    return <Navigate to={ROUTE_PATHS.forums} replace />;
  }

  const forumId = scopeContext?.forum?.routeId ?? undefined;
  const pathname = forumId ? buildForumPath(forumId, params.tab) : route.pathname;
  const tab = mode === "overview-tab" ? params.tab : undefined;
  const forumTab = mode === "forum-tab" ? params.tab : undefined;

  return (
    <BrowserRouteHost>
      <ForumsViewRouteStandalone
        pathname={pathname}
        search={route.searchWithPrefix}
        tab={tab}
        forumId={forumId}
        forumTab={forumTab}
        onNavigatePath={(targetPath) => navigate(targetPath)}
      />
    </BrowserRouteHost>
  );
}
