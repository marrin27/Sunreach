import { notFound } from "next/navigation";
import ProfileNextPage from "@/app/next/ProfileNextPage";
import { resolveScopeContext } from "@/app/next/scopedRouteUtils";

export default async function ScopedProfileRoutePage({ params }) {
  const resolvedParams = await params;
  const scopeContext = resolveScopeContext(resolvedParams?.scope);

  if (!scopeContext || scopeContext.scopeType !== "profile") {
    notFound();
  }

  return <ProfileNextPage profileHandle={scopeContext.handle} />;
}
