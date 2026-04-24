import { notFound, redirect } from "next/navigation";
import ProfileNextPage from "@/platform/next/routing/next/ProfileNextPage";
import { normalizeProfileTab } from "@/platform/next/routing/next/profileRouteUtils";
import { resolveReservedScopeTabPath, resolveScopeContext } from "@/platform/next/routing/next/scopedRouteUtils";

export default async function ScopedProfileTabRoutePage({ params }) {
  const resolvedParams = await params;
  const reservedScopeTabPath = resolveReservedScopeTabPath(resolvedParams?.scope, resolvedParams?.tab);
  if (reservedScopeTabPath) {
    redirect(reservedScopeTabPath);
  }

  const scopeContext = resolveScopeContext(resolvedParams?.scope);
  const normalizedTab = normalizeProfileTab(resolvedParams?.tab);

  if (!scopeContext || scopeContext.scopeType !== "profile" || !normalizedTab) {
    notFound();
  }

  return <ProfileNextPage profileHandle={scopeContext.handle} initialActiveTab={normalizedTab} />;
}
