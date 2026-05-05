"use client";

import { useRouter } from "next/navigation";
import { ListsPageRouteStandalone } from "@/application/pages/ListsPageRoute";
import NextRouteHost from "@/application/appRouter/shell/NextRouteHost";
import { buildListPath } from "@/application/routing/viewRouteHelpers";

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
