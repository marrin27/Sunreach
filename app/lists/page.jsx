"use client";

import { useRouter } from "next/navigation";
import { ListsPageRouteStandalone } from "@/shared/routing/pages/ListsPageRoute";
import NextRouteHost from "@/shared/routing/next/NextRouteHost";

export default function ListsRoutePage() {
  const router = useRouter();

  return (
    <NextRouteHost>
      <ListsPageRouteStandalone
        pathname="/lists"
        onNavigatePath={(targetPath) => router.push(targetPath)}
      />
    </NextRouteHost>
  );
}
