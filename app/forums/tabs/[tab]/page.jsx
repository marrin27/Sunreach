"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { ForumsPageRouteStandalone } from "../../../../src/app/pages/ForumsPageRoute";
import NextRouteHost from "../../../../src/app/next/NextRouteHost";

export default function ForumsTabRoutePage({ params }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const tab = params?.tab;
  const search = searchParams.toString();

  return (
    <NextRouteHost>
      <ForumsPageRouteStandalone
        pathname={tab ? `/forums/tabs/${tab}` : "/forums"}
        search={search ? `?${search}` : ""}
        tab={tab}
        onNavigatePath={(targetPath) => router.push(targetPath)}
      />
    </NextRouteHost>
  );
}
