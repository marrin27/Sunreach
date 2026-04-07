"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { ForumsPageRouteStandalone } from "../../src/app/pages/ForumsPageRoute";
import NextRouteHost from "../../src/app/next/NextRouteHost";

export default function ForumsRoutePage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const search = searchParams.toString();

  return (
    <NextRouteHost>
      <ForumsPageRouteStandalone
        pathname="/forums"
        search={search ? `?${search}` : ""}
        onNavigatePath={(targetPath) => router.push(targetPath)}
      />
    </NextRouteHost>
  );
}
