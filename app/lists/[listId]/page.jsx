"use client";

import { use } from "react";
import { useRouter } from "next/navigation";
import { ListsPageRouteStandalone } from "@/application/pages/ListsPageRoute";
import NextRouteHost from "@/application/appRouter/shell/NextRouteHost";
import { buildListPath } from "@/application/routing/viewRouteHelpers";

export default function ListDetailRoutePage({ params }) {
  const router = useRouter();
  const routeParams = use(params);
  const listId = routeParams?.listId;

  return (
    <NextRouteHost>
      <ListsPageRouteStandalone
        pathname={buildListPath(listId)}
        listId={listId}
        onNavigatePath={(targetPath) => router.push(targetPath)}
      />
    </NextRouteHost>
  );
}
