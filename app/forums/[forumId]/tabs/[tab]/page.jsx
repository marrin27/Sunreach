"use client";

import { use, useEffect } from "react";
import { getForoByRouteOrId } from "@/shared/repositories/forum";
import { useRouter } from "next/navigation";
import { ForumsPageRouteStandalone } from "@/shared/routing/pages/ForumsPageRoute";
import NextRouteHost from "@/shared/routing/next/NextRouteHost";

function logForumTabRoutePageDebug(step, payload) {
  if (process.env.NODE_ENV === "production") return;
  // eslint-disable-next-line no-console
  console.log(`[viewport-debug][forums-tab-route-page] ${step}`, payload);
}

export default function ForumDetailTabRoutePage({ params }) {
  const router = useRouter();
  const routeParams = use(params);
  const forumId = routeParams?.forumId;
  const resolvedForum = forumId ? getForoByRouteOrId(forumId) : null;
  const normalizedForumRouteId = resolvedForum?.routeId ?? null;
  const tab = routeParams?.tab;
  const isInvalidForumRoute = Boolean(forumId) && !resolvedForum;

  logForumTabRoutePageDebug("resolve", {
    forumId: forumId ?? null,
    tab: tab ?? null,
    resolvedForumId: resolvedForum?.id ?? null,
    resolvedForumRouteId: normalizedForumRouteId,
    isInvalidForumRoute,
  });

  useEffect(() => {
    if (!isInvalidForumRoute) return;
    logForumTabRoutePageDebug("redirect-invalid-forum", {
      forumId,
      tab,
      targetPath: "/forums",
    });
    router.replace("/forums");
  }, [forumId, isInvalidForumRoute, router, tab]);

  if (isInvalidForumRoute) return null;

  return (
    <NextRouteHost>
      <ForumsPageRouteStandalone
        pathname={normalizedForumRouteId && tab ? `/forums/${normalizedForumRouteId}/tabs/${tab}` : "/forums"}
        forumId={normalizedForumRouteId}
        forumTab={tab}
        onNavigatePath={(targetPath) => router.push(targetPath)}
      />
    </NextRouteHost>
  );
}
