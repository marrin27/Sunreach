import { useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { getForoByRouteOrId } from "@/features/forums/repositories";
import { ForumsViewRouteStandalone } from "@/application/routes/ForumsRoute";
import BrowserRouteHost from "@/application/appShell/BrowserRouteHost";
import { FORUMS_PATH } from "@/application/navigation/paths";

export default function ForumRouteBridge({
  params,
  getPathname,
  getStandaloneProps,
}) {
  const navigate = useNavigate();
  const routerParams = useParams();
  const routeParams = params ?? routerParams;
  const forumId = routeParams?.forumId;
  const resolvedForum = forumId ? getForoByRouteOrId(forumId) : null;
  const normalizedForumRouteId = resolvedForum?.routeId ?? null;
  const isInvalidForumRoute = Boolean(forumId) && !resolvedForum;
  useEffect(() => {
    if (!isInvalidForumRoute) return;
    navigate(FORUMS_PATH, { replace: true });
  }, [isInvalidForumRoute, navigate]);

  if (isInvalidForumRoute) return null;

  const pathname = getPathname?.({ normalizedForumRouteId, routeParams }) ?? FORUMS_PATH;
  const standaloneProps = getStandaloneProps?.({ normalizedForumRouteId, routeParams }) ?? {};

  return (
    <BrowserRouteHost>
      <ForumsViewRouteStandalone
        pathname={pathname}
        forumId={normalizedForumRouteId}
        onNavigatePath={(targetPath) => navigate(targetPath)}
        {...standaloneProps}
      />
    </BrowserRouteHost>
  );
}
