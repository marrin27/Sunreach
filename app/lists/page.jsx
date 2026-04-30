"use client";

import { useRouter } from "next/navigation";
import { ListsPageRouteStandalone } from "@/app/next/routing/pages/ListsPageRoute";
import NextRouteHost from "@/app/next/routing/next/NextRouteHost";
import { buildListPath } from "@/app/next/routing/helpers/viewRouteHelpers";

export default function ListsRoutePage() {
  const router = useRouter();

  return (
    <NextRouteHost>
      <ListsPageRouteStandalone
        pathname={buildListPath()}
        onNavigatePath={(targetPath) => router.push(targetPath)}
      />
    </NextRouteHost>
  );
}
