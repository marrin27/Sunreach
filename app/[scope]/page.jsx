import { notFound, redirect } from "next/navigation";
import { ProfilePageRouteStandalone } from "@/application/pages/ProfilePageRoute";
import NextRouteHost from "@/application/routeShell/NextRouteHost";
import { resolveReservedScopePath, resolveScopeContext } from "@/application/routeAdapters/scope/scopedRouteUtils";

export default async function ScopedProfileRoutePage({ params, searchParams }) {
  const resolvedParams = await params;
  const resolvedSearchParams = await searchParams;
  const reservedScopePath = resolveReservedScopePath(resolvedParams?.scope);
  if (reservedScopePath) {
    redirect(reservedScopePath);
  }

  const scopeContext = resolveScopeContext(resolvedParams?.scope);

  if (!scopeContext || scopeContext.scopeType !== "profile") {
    notFound();
  }

  return (
    <NextRouteHost>
      <ProfilePageRouteStandalone
        profileHandle={scopeContext.handle}
        profileUserId={resolvedSearchParams?.userId}
      />
    </NextRouteHost>
  );
}
