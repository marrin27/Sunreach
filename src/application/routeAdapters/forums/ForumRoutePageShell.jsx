"use client";

import { use, useEffect } from "react";
import { useRouter } from "next/navigation";
import { getForoByRouteOrId } from "@/features/forums/repositories";
import { ForumsPageRouteStandalone } from "@/application/pages/ForumsPageRoute";
import NextRouteHost from "@/application/routeShell/NextRouteHost";
import { FORUMS_PATH } from "@/application/navigation/paths";

export default function ForumRoutePageShell({
  params,
  getPathname,
  getStandaloneProps,
}) {
  const router = useRouter();
  const routeParams = use(params);
  const forumId = routeParams?.forumId;
  const resolvedForum = forumId ? getForoByRouteOrId(forumId) : null;
  const normalizedForumRouteId = resolvedForum?.routeId ?? null;
  const isInvalidForumRoute = Boolean(forumId) && !resolvedForum;
  useEffect(() => {
    if (!isInvalidForumRoute) return;
    router.replace(FORUMS_PATH);
  }, [isInvalidForumRoute, router]);

  if (isInvalidForumRoute) return null;

  const pathname = getPathname?.({ normalizedForumRouteId, routeParams }) ?? FORUMS_PATH;
  const standaloneProps = getStandaloneProps?.({ normalizedForumRouteId, routeParams }) ?? {};

  return (
    <NextRouteHost>
      <ForumsPageRouteStandalone
        pathname={pathname}
        forumId={normalizedForumRouteId}
        onNavigatePath={(targetPath) => router.push(targetPath)}
        {...standaloneProps}
      />
    </NextRouteHost>
  );
}
