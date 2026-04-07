"use client";

import { useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import AppProviders from "../../src/app/AppProviders";
import { LoginPageRouteStandalone } from "../../src/app/pages/LoginPageRoute";
import { useUiStore } from "../../src/app/state/uiStore";
import { resolveAuthFromPath } from "../../src/shared/navigation/authNavigationContract";

function LoginRouteContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { isAuthenticated } = useUiStore();
  const search = searchParams.toString();

  useEffect(() => {
    if (!isAuthenticated) return;
    const targetPath = resolveAuthFromPath({
      search: search ? `?${search}` : "",
      fallbackPath: "/home",
    });
    router.replace(targetPath);
  }, [isAuthenticated, router, search]);

  if (isAuthenticated) {
    return null;
  }

  return (
    <LoginPageRouteStandalone
      search={search ? `?${search}` : ""}
      onNavigatePath={(targetPath) => router.replace(targetPath)}
    />
  );
}

export default function LoginRoutePage() {
  return (
    <AppProviders>
      <LoginRouteContent />
    </AppProviders>
  );
}
