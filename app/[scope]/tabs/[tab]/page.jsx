import { notFound } from "next/navigation";
import ProfileNextPage from "@/app/next/ProfileNextPage";
import { normalizeProfileTab } from "@/app/next/profileRouteUtils";
import { resolveScopeContext } from "@/app/next/scopedRouteUtils";

export default async function ScopedProfileTabRoutePage({ params }) {
  const resolvedParams = await params;
  const scopeContext = resolveScopeContext(resolvedParams?.scope);
  const normalizedTab = normalizeProfileTab(resolvedParams?.tab);

  if (!scopeContext || scopeContext.scopeType !== "profile" || !normalizedTab) {
    notFound();
  }

  return <ProfileNextPage profileHandle={scopeContext.handle} initialActiveTab={normalizedTab} />;
}
