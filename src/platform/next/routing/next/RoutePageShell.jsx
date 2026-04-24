"use client";

import { Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import NextRouteHost from "./NextRouteHost";

function RoutePageShellContent({ children, withRouteHost }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const search = searchParams.toString();
  const searchWithPrefix = search ? `?${search}` : "";

  const content = children({
    router,
    searchParams,
    search,
    searchWithPrefix,
    push: (targetPath) => router.push(targetPath),
    replace: (targetPath) => router.replace(targetPath),
  });

  if (!withRouteHost) {
    return content;
  }

  return <NextRouteHost>{content}</NextRouteHost>;
}

export default function RoutePageShell({ children, withRouteHost = true }) {
  return (
    <Suspense fallback={null}>
      <RoutePageShellContent withRouteHost={withRouteHost}>{children}</RoutePageShellContent>
    </Suspense>
  );
}
