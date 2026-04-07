import { notFound } from "next/navigation";
import ProfileNextPage from "@/app/next/ProfileNextPage";
import { resolveScopeContext } from "@/app/next/scopedRouteUtils";

export default function ScopedProfileRoutePage({ params }) {
  const scopeContext = resolveScopeContext(params?.scope);

  if (!scopeContext || scopeContext.scopeType !== "profile") {
    notFound();
  }

  return <ProfileNextPage profileHandle={scopeContext.handle} />;
}
