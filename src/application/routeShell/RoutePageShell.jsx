"use client";

import { Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import NextRouteHost from "./NextRouteHost";

/**
 * Resolves app-router navigation helpers for routed page render functions.
 *
 * @param {Object} props
 * @param {Function} props.children Render function receiving router/search helpers.
 * @param {boolean} props.withRouteHost Whether to wrap content in NextRouteHost.
 * @returns {JSX.Element}
 */
function RoutePageShellContent({ children, withRouteHost }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const search = searchParams.toString();
  const searchWithPrefix = search ? `?${search}` : "";

  // Children are render functions so route files can read search params inside
  // Suspense without every page duplicating this app-router plumbing.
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

/**
 * Suspense boundary for pages that depend on Next search params.
 *
 * @param {Object} props
 * @param {Function} props.children Render function receiving route helpers.
 * @param {boolean} [props.withRouteHost=true] Wrap content with the app route host.
 * @returns {JSX.Element}
 */
export default function RoutePageShell({ children, withRouteHost = true }) {
  return (
    <Suspense fallback={null}>
      <RoutePageShellContent withRouteHost={withRouteHost}>{children}</RoutePageShellContent>
    </Suspense>
  );
}
