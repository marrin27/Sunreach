"use client";

import { use, useEffect } from "react";
import { getForoByRouteOrId } from "@/shared/repositories/forum";
import { useRouter } from "next/navigation";
import { ForumsPageRouteStandalone } from "@/shared/routing/pages/ForumsPageRoute";
import NextRouteHost from "@/shared/routing/next/NextRouteHost";

function logForumRoutePageDebug(step, payload) {
  if (process.env.NODE_ENV === "production") return;
  // eslint-disable-next-line no-console
  console.log(`[viewport-debug][forums-route-page] ${step}`, payload);
}

export default function ForumDetailRoutePage({ params }) {
  const router = useRouter();
  const routeParams = use(params);
  const forumId = routeParams?.forumId;
  const resolvedForum = forumId ? getForoByRouteOrId(forumId) : null;
  const normalizedForumRouteId = resolvedForum?.routeId ?? null;
  const isInvalidForumRoute = Boolean(forumId) && !resolvedForum;

  logForumRoutePageDebug("resolve", {
    forumId: forumId ?? null,
    resolvedForumId: resolvedForum?.id ?? null,
    resolvedForumRouteId: normalizedForumRouteId,
    isInvalidForumRoute,
  });

  useEffect(() => {
    if (!isInvalidForumRoute) return;
    logForumRoutePageDebug("redirect-invalid-forum", {
      forumId,
      targetPath: "/forums",
    });
    router.replace("/forums");
  }, [forumId, isInvalidForumRoute, router]);

  if (isInvalidForumRoute) return null;

  return (
    <NextRouteHost>
      <ForumsPageRouteStandalone
        pathname={normalizedForumRouteId ? `/forums/${normalizedForumRouteId}` : "/forums"}
        forumId={normalizedForumRouteId}
        onNavigatePath={(targetPath) => router.push(targetPath)}
      />
    </NextRouteHost>
  );
}
