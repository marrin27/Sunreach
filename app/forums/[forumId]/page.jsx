"use client";

import { use } from "react";
import { getForoByRouteOrId } from "@/shared/repositories/forum";
import { useRouter, useSearchParams } from "next/navigation";
import { ForumsPageRouteStandalone } from "@/app/pages/ForumsPageRoute";
import NextRouteHost from "@/app/next/NextRouteHost";

export default function ForumDetailRoutePage({ params }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const resolvedParams = use(params);
  const forumId = resolvedParams?.forumId;
  const resolvedForum = forumId ? getForoByRouteOrId(forumId) : null;
  const normalizedForumRouteId = resolvedForum?.routeId ?? null;
  const search = searchParams.toString();
  const isInvalidForumRoute = Boolean(forumId) && !resolvedForum;

  if (isInvalidForumRoute) {
    router.replace("/forums");
    return null;
  }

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
