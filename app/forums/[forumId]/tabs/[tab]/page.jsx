"use client";

import { use } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { ForumsPageRouteStandalone } from "@/app/pages/ForumsPageRoute";
import NextRouteHost from "@/app/next/NextRouteHost";

export default function ForumDetailTabRoutePage({ params }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const resolvedParams = use(params);
  const forumId = resolvedParams?.forumId;
  const tab = resolvedParams?.tab;
  const search = searchParams.toString();

  return (
    <NextRouteHost>
      <ForumsPageRouteStandalone
        pathname={forumId && tab ? `/forums/${forumId}/tabs/${tab}` : "/forums"}
        search={search ? `?${search}` : ""}
        forumId={forumId}
        forumTab={tab}
        onNavigatePath={(targetPath) => router.push(targetPath)}
      />
    </NextRouteHost>
  );
}
