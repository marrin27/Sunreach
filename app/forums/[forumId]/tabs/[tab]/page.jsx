"use client";

import { Suspense, use, useEffect } from "react";
import { getForoByRouteOrId } from "@/shared/repositories/forum";
import { useRouter, useSearchParams } from "next/navigation";
import { ForumsPageRouteStandalone } from "@/app/pages/ForumsPageRoute";
import NextRouteHost from "@/app/next/NextRouteHost";

function logForumTabRoutePageDebug(step, payload) {
  if (process.env.NODE_ENV === "production") return;
  // eslint-disable-next-line no-console
  console.log(`[viewport-debug][forums-tab-route-page] ${step}`, payload);
}

function ForumDetailTabRoutePageContent({ params }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const resolvedParams = use(params);
  const forumId = resolvedParams?.forumId;
  const resolvedForum = forumId ? getForoByRouteOrId(forumId) : null;
  const normalizedForumRouteId = resolvedForum?.routeId ?? null;
  const tab = resolvedParams?.tab;
  const search = searchParams.toString();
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
        search={search ? `?${search}` : ""}
        forumId={normalizedForumRouteId}
        forumTab={tab}
        onNavigatePath={(targetPath) => router.push(targetPath)}
      />
    </NextRouteHost>
  );
}

export default function ForumDetailTabRoutePage({ params }) {
  return (
    <Suspense fallback={null}>
      <ForumDetailTabRoutePageContent params={params} />
    </Suspense>
  );
}
