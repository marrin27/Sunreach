import { useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { getForoByRouteOrId } from "@/features/forums/repositories";
import { ForumsPageRouteStandalone } from "@/application/pages/ForumsPageRoute";
import BrowserRouteHost from "@/application/routeShell/BrowserRouteHost";
import { FORUMS_PATH } from "@/application/navigation/paths";

export default function ForumRoutePageShell({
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
      <ForumsPageRouteStandalone
        pathname={pathname}
        forumId={normalizedForumRouteId}
        onNavigatePath={(targetPath) => navigate(targetPath)}
        {...standaloneProps}
      />
    </BrowserRouteHost>
  );
}
