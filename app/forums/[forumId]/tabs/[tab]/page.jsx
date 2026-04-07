"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { ForumsPageRouteStandalone } from "../../../../../src/app/pages/ForumsPageRoute";
import NextRouteHost from "../../../../../src/app/next/NextRouteHost";

export default function ForumDetailTabRoutePage({ params }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const forumId = params?.forumId;
  const tab = params?.tab;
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
