"use client";

import { Suspense, use, useEffect } from "react";
import { getForoByRouteOrId } from "@/shared/repositories/forum";
import { useRouter } from "next/navigation";
import { ForumsPageRouteStandalone } from "@/app/pages/ForumsPageRoute";
import RoutePageShell from "@/app/next/RoutePageShell";

function logForumRoutePageDebug(step, payload) {
  if (process.env.NODE_ENV === "production") return;
  // eslint-disable-next-line no-console
  console.log(`[viewport-debug][forums-route-page] ${step}`, payload);
}

function ForumDetailRoutePageContent({ params }) {
  const router = useRouter();
  const resolvedParams = use(params);
  const forumId = resolvedParams?.forumId;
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
    <RoutePageShell>
      {({ searchWithPrefix, push }) => (
        <ForumsPageRouteStandalone
          pathname={normalizedForumRouteId ? `/forums/${normalizedForumRouteId}` : "/forums"}
          search={searchWithPrefix}
          forumId={normalizedForumRouteId}
          onNavigatePath={push}
        />
      )}
    </RoutePageShell>
  );
}

export default function ForumDetailRoutePage({ params }) {
  return (
    <Suspense fallback={null}>
      <ForumDetailRoutePageContent params={params} />
    </Suspense>
  );
}
