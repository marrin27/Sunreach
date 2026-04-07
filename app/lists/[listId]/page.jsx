"use client";

import { useRouter } from "next/navigation";
import { ListsPageRouteStandalone } from "../../../../src/app/pages/ListsPageRoute";
import NextRouteHost from "../../../../src/app/next/NextRouteHost";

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
