import { notFound, redirect } from "next/navigation";
import ProfileNextPage from "@/app/next/routing/next/ProfileNextPage";
import { resolveReservedScopePath, resolveScopeContext } from "@/app/next/routing/next/scopedRouteUtils";

export default async function ScopedProfileRoutePage({ params }) {
  const resolvedParams = await params;
  const reservedScopePath = resolveReservedScopePath(resolvedParams?.scope);
  if (reservedScopePath) {
    redirect(reservedScopePath);
  }

  const scopeContext = resolveScopeContext(resolvedParams?.scope);

  if (!scopeContext || scopeContext.scopeType !== "profile") {
    notFound();
  }

  return <ProfileNextPage profileHandle={scopeContext.handle} />;
}
