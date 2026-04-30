"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { LoginPageRouteStandalone } from "@/app/next/routing/pages/LoginPageRoute";
import { useUiStore } from "@/app/next/state/uiStore";
import { resolveAuthFromPath } from "@/app/next/navigation/authNavigationContract";
import RoutePageShell from "@/app/next/routing/next/RoutePageShell";
import { HOME_PATH } from "@/app/next/routing/helpers/routePaths";

function LoginRouteContent({ searchWithPrefix, replace }) {
  const router = useRouter();
  const { isAuthenticated } = useUiStore();

  useEffect(() => {
    if (!isAuthenticated) return;
    const targetPath = resolveAuthFromPath({
      search: searchWithPrefix,
      fallbackPath: HOME_PATH,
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
