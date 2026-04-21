"use client";

import { useRouter } from "next/navigation";
import { ListsPageRouteStandalone } from "@/shared/routing/pages/ListsPageRoute";
import NextRouteHost from "@/shared/routing/next/NextRouteHost";

export default function ListDetailRoutePage({ params }) {
  const router = useRouter();
  const listId = params?.listId;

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
