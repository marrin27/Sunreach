import { notFound, redirect } from "next/navigation";
import ProfileNextPage from "@/application/appRouter/profile/ProfileNextPage";
import { normalizeProfileTab } from "@/application/appRouter/profile/profileRouteUtils";
import { resolveReservedScopeTabPath, resolveScopeContext } from "@/application/appRouter/scope/scopedRouteUtils";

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
