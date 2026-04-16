"use client";

import { Suspense, use, useEffect } from "react";
import { getForoByRouteOrId } from "@/shared/repositories/forum";
import { useRouter } from "next/navigation";
import { ForumsPageRouteStandalone } from "@/app/pages/ForumsPageRoute";
import RoutePageShell from "@/app/next/RoutePageShell";

function logForumTabRoutePageDebug(step, payload) {
  if (process.env.NODE_ENV === "production") return;
  // eslint-disable-next-line no-console
  console.log(`[viewport-debug][forums-tab-route-page] ${step}`, payload);
}

function ForumDetailTabRoutePageContent({ params }) {
  const router = useRouter();
  const resolvedParams = use(params);
  const forumId = resolvedParams?.forumId;
  const resolvedForum = forumId ? getForoByRouteOrId(forumId) : null;
  const normalizedForumRouteId = resolvedForum?.routeId ?? null;
  const tab = resolvedParams?.tab;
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
    <RoutePageShell>
      {({ searchWithPrefix, push }) => (
        <ForumsPageRouteStandalone
          pathname={normalizedForumRouteId && tab ? `/forums/${normalizedForumRouteId}/tabs/${tab}` : "/forums"}
          search={searchWithPrefix}
          forumId={normalizedForumRouteId}
          forumTab={tab}
          onNavigatePath={push}
        />
      )}
    </RoutePageShell>
  );
}

export default function ForumDetailTabRoutePage({ params }) {
  return (
    <Suspense fallback={null}>
      <ForumDetailTabRoutePageContent params={params} />
    </Suspense>
  );
}
