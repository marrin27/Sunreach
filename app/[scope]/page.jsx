import { notFound } from "next/navigation";
import ProfileNextPage from "../../src/app/next/ProfileNextPage";
import { resolveScopeContext } from "../../src/app/next/scopedRouteUtils";

export default function ScopedProfileRoutePage({ params }) {
  const scopeContext = resolveScopeContext(params?.scope);

  if (!scopeContext || scopeContext.scopeType !== "profile") {
    notFound();
  }

  return <ProfileNextPage profileHandle={scopeContext.handle} />;
}
