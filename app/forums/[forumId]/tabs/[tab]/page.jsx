"use client";

import { use } from "react";
import { getForoByRouteOrId } from "@/shared/repositories/forum";
import { useRouter, useSearchParams } from "next/navigation";
import { ForumsPageRouteStandalone } from "@/app/pages/ForumsPageRoute";
import NextRouteHost from "@/app/next/NextRouteHost";

export default function ForumDetailTabRoutePage({ params }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const resolvedParams = use(params);
  const forumId = resolvedParams?.forumId;
  const resolvedForum = forumId ? getForoByRouteOrId(forumId) : null;
  const normalizedForumRouteId = resolvedForum?.routeId ?? null;
  const tab = resolvedParams?.tab;
  const search = searchParams.toString();
  const isInvalidForumRoute = Boolean(forumId) && !resolvedForum;

  if (isInvalidForumRoute) {
    router.replace("/forums");
    return null;
  }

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
