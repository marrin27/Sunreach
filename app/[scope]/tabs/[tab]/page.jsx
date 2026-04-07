import { notFound } from "next/navigation";
import ProfileNextPage from "../../../../src/app/next/ProfileNextPage";
import { normalizeProfileTab } from "../../../../src/app/next/profileRouteUtils";
import { resolveScopeContext } from "../../../../src/app/next/scopedRouteUtils";

export default function ScopedProfileTabRoutePage({ params }) {
  const scopeContext = resolveScopeContext(params?.scope);
  const normalizedTab = normalizeProfileTab(params?.tab);

  if (!scopeContext || scopeContext.scopeType !== "profile" || !normalizedTab) {
    notFound();
  }

  return <ProfileNextPage profileHandle={scopeContext.handle} initialActiveTab={normalizedTab} />;
}
