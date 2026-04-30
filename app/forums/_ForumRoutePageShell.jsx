"use client";

import { use, useEffect } from "react";
import { useRouter } from "next/navigation";
import { getForoByRouteOrId } from "@/features/forums/repositories/forum";
import { ForumsPageRouteStandalone } from "@/app/next/routing/pages/ForumsPageRoute";
import NextRouteHost from "@/app/next/routing/next/NextRouteHost";
import { FORUMS_PATH } from "@/app/next/routing/helpers/routePaths";

function logForumRoutePageDebug(tag, step, payload) {
  if (process.env.NODE_ENV === "production") return;
  // eslint-disable-next-line no-console
  console.log(`[viewport-debug][${tag}] ${step}`, payload);
}

export default function ForumRoutePageShell({
  params,
  debugTag,
  getPathname,
  getStandaloneProps,
  getRedirectPayload,
}) {
  const router = useRouter();
  const routeParams = use(params);
  const forumId = routeParams?.forumId;
  const resolvedForum = forumId ? getForoByRouteOrId(forumId) : null;
  const normalizedForumRouteId = resolvedForum?.routeId ?? null;
  const isInvalidForumRoute = Boolean(forumId) && !resolvedForum;

  logForumRoutePageDebug(debugTag, "resolve", {
    forumId: forumId ?? null,
    resolvedForumId: resolvedForum?.id ?? null,
    resolvedForumRouteId: normalizedForumRouteId,
    isInvalidForumRoute,
    ...getRedirectPayload?.({ routeParams, forumId }),
  });

  useEffect(() => {
    if (!isInvalidForumRoute) return;
    logForumRoutePageDebug(debugTag, "redirect-invalid-forum", {
      ...getRedirectPayload?.({ routeParams, forumId }),
      targetPath: FORUMS_PATH,
    });
    router.replace(FORUMS_PATH);
  }, [debugTag, forumId, getRedirectPayload, isInvalidForumRoute, routeParams, router]);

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
