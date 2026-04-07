"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { ForumsPageRouteStandalone } from "../../../src/app/pages/ForumsPageRoute";
import NextRouteHost from "../../../src/app/next/NextRouteHost";

export default function ForumDetailRoutePage({ params }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const forumId = params?.forumId;
  const search = searchParams.toString();

  return (
    <NextRouteHost>
      <ForumsPageRouteStandalone
        pathname={forumId ? `/forums/${forumId}` : "/forums"}
        search={search ? `?${search}` : ""}
        forumId={forumId}
        onNavigatePath={(targetPath) => router.push(targetPath)}
      />
    </NextRouteHost>
  );
}
