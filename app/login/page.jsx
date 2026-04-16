"use client";

import { Suspense, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { LoginPageRouteStandalone } from "@/app/pages/LoginPageRoute";
import { useUiStore } from "@/app/state/uiStore";
import { resolveAuthFromPath } from "@/shared/navigation/authNavigationContract";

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
    <Suspense fallback={null}>
      <LoginRouteContent />
    </Suspense>
  );
}
