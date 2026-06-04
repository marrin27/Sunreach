import { Navigate, useLocation, useNavigate, useParams } from "react-router-dom";
import BrowserRouteHost from "@/application/routeShell/BrowserRouteHost";
import { ROUTE_PATHS } from "@/application/navigation/paths";
import { buildForumPath } from "@/application/navigation/viewPaths";
import { ForumsPageRouteStandalone } from "@/application/pages/ForumsPageRoute";
import { getForoByRouteOrId } from "@/features/forums/repositories";

function useCurrentRoute() {
  const location = useLocation();
  return {
    pathname: location.pathname,
    searchWithPrefix: location.search,
  };
}

export default function ForumsRoute({ mode }) {
  const navigate = useNavigate();
  const route = useCurrentRoute();
  const params = useParams();
  const routeForum = params.forumId ? getForoByRouteOrId(params.forumId) : null;

  if (params.forumId && !routeForum) {
    return <Navigate to={ROUTE_PATHS.forums} replace />;
  }

  const forumId = routeForum?.routeId ?? undefined;
  const pathname = forumId ? buildForumPath(forumId, params.tab) : route.pathname;
  const tab = mode === "overview-tab" ? params.tab : undefined;
  const forumTab = mode === "forum-tab" ? params.tab : undefined;

  return (
    <BrowserRouteHost>
      <ForumsPageRouteStandalone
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
