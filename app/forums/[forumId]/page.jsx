"use client";

import { Suspense, use, useEffect } from "react";
import { getForoByRouteOrId } from "@/shared/repositories/forum";
import { useRouter, useSearchParams } from "next/navigation";
import { ForumsPageRouteStandalone } from "@/app/pages/ForumsPageRoute";
import NextRouteHost from "@/app/next/NextRouteHost";

function logForumRoutePageDebug(step, payload) {
  if (process.env.NODE_ENV === "production") return;
  // eslint-disable-next-line no-console
  console.log(`[viewport-debug][forums-route-page] ${step}`, payload);
}

function ForumDetailRoutePageContent({ params }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const resolvedParams = use(params);
  const forumId = resolvedParams?.forumId;
  const resolvedForum = forumId ? getForoByRouteOrId(forumId) : null;
  const normalizedForumRouteId = resolvedForum?.routeId ?? null;
  const search = searchParams.toString();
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
        search={search ? `?${search}` : ""}
        forumId={normalizedForumRouteId}
        onNavigatePath={(targetPath) => router.push(targetPath)}
      />
    </NextRouteHost>
  );
}

export default function ForumDetailRoutePage({ params }) {
  return (
    <Suspense fallback={null}>
      <ForumDetailRoutePageContent params={params} />
    </Suspense>
  );
}
