"use client";

import { use } from "react";
import { useRouter } from "next/navigation";
import { ListsPageRouteStandalone } from "@/app/next/routing/pages/ListsPageRoute";
import NextRouteHost from "@/app/next/routing/next/NextRouteHost";
import { buildListPath } from "@/app/next/routing/helpers/viewRouteHelpers";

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
