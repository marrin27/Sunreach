import { notFound, redirect } from "next/navigation";
import { ProfilePageRouteStandalone } from "@/application/pages/ProfilePageRoute";
import NextRouteHost from "@/application/routeShell/NextRouteHost";
import { normalizeProfileTab } from "@/application/routeAdapters/profile/profileRouteUtils";
import { resolveReservedScopeTabPath, resolveScopeContext } from "@/application/routeAdapters/scope/scopedRouteUtils";

export default async function ScopedProfileTabRoutePage({ params, searchParams }) {
  const resolvedParams = await params;
  const resolvedSearchParams = await searchParams;
  const reservedScopeTabPath = resolveReservedScopeTabPath(resolvedParams?.scope, resolvedParams?.tab);
  if (reservedScopeTabPath) {
    redirect(reservedScopeTabPath);
  }

  const scopeContext = resolveScopeContext(resolvedParams?.scope);
  const normalizedTab = normalizeProfileTab(resolvedParams?.tab);

  if (!scopeContext || scopeContext.scopeType !== "profile" || !normalizedTab) {
    notFound();
  }

  return (
    <NextRouteHost>
      <ProfilePageRouteStandalone
        profileHandle={scopeContext.handle}
        profileUserId={resolvedSearchParams?.userId}
        initialActiveTab={normalizedTab}
      />
    </NextRouteHost>
  );
}
