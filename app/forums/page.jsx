"use client";

import { useSearchParams } from "next/navigation";
import { ForumsPageRouteStandalone } from "../../src/app/pages/ForumsPageRoute";
import NextRouteHost from "../../src/app/next/NextRouteHost";

export default function ForumsRoutePage() {
  const searchParams = useSearchParams();
  const topic = searchParams.get("topic");
  const search = topic ? `?topic=${encodeURIComponent(topic)}` : "";

  return (
    <NextRouteHost>
      <ForumsPageRouteStandalone pathname="/forums" search={search} />
    </NextRouteHost>
  );
}
