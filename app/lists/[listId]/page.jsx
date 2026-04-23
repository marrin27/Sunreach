"use client";

import { use } from "react";
import { useRouter } from "next/navigation";
import { ListsPageRouteStandalone } from "@/platform/next/routing/pages/ListsPageRoute";
import NextRouteHost from "@/platform/next/routing/next/NextRouteHost";

export default function ListDetailRoutePage({ params }) {
  const router = useRouter();
  const routeParams = use(params);
  const listId = routeParams?.listId;

  return (
    <NextRouteHost>
      <ListsPageRouteStandalone
        pathname={listId ? `/lists/${listId}` : "/lists"}
        listId={listId}
        onNavigatePath={(targetPath) => router.push(targetPath)}
      />
    </NextRouteHost>
  );
}
