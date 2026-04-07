"use client";

import { use } from "react";
import { useRouter } from "next/navigation";
import { ListsPageRouteStandalone } from "@/app/pages/ListsPageRoute";
import NextRouteHost from "@/app/next/NextRouteHost";

export default function ListDetailRoutePage({ params }) {
  const router = useRouter();
  const resolvedParams = use(params);
  const listId = resolvedParams?.listId;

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
