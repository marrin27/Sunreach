"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { LoginPageRouteStandalone } from "@/app/pages/LoginPageRoute";
import { useUiStore } from "@/app/state/uiStore";
import { resolveAuthFromPath } from "@/shared/navigation/authNavigationContract";
import RoutePageShell from "@/app/next/RoutePageShell";

function LoginRouteContent({ searchWithPrefix, replace }) {
  const router = useRouter();
  const { isAuthenticated } = useUiStore();

  useEffect(() => {
    if (!isAuthenticated) return;
    const targetPath = resolveAuthFromPath({
      search: searchWithPrefix,
      fallbackPath: "/home",
    });
    router.replace(targetPath);
  }, [isAuthenticated, router, searchWithPrefix]);

  if (isAuthenticated) {
    return null;
  }

  return (
    <LoginPageRouteStandalone
      search={searchWithPrefix}
      onNavigatePath={replace}
    />
  );
}

export default function LoginRoutePage() {
  return (
    <RoutePageShell withRouteHost={false}>
      {({ searchWithPrefix, replace }) => (
        <LoginRouteContent searchWithPrefix={searchWithPrefix} replace={replace} />
      )}
    </RoutePageShell>
  );
}
