import { notFound } from "next/navigation";
import FeedEntityNextPage from "@/app/next/FeedEntityNextPage";
import {
  buildScopedDetailBackPath,
  isEntityInsideScope,
  resolveScopeContext,
} from "@/app/next/scopedRouteUtils";
import { resolveServerRouteProps } from "@/app/next/resolveServerRouteProps";
import { resolveFeedEntity } from "@/shared/repositories/feedEntityRepository";
import { resolveDetailBackPath } from "@/app/next/feedNavigationPaths";

export default async function ScopedOpinionDetailPage({ params, searchParams }) {
  const { params: resolvedParams, searchParams: resolvedSearchParams } = await resolveServerRouteProps({
    params,
    searchParams,
  });
  const scopeContext = resolveScopeContext(resolvedParams?.scope);
  const opinionId = resolvedParams?.opinionId;
  const entity = resolveFeedEntity("opinion", opinionId);

  if (!scopeContext || !opinionId || !entity || !isEntityInsideScope(scopeContext, entity)) {
    notFound();
  }

  const scopedFallbackPath = buildScopedDetailBackPath(scopeContext, "opinion", opinionId);
  const fallbackBackPath = resolveDetailBackPath({
    nonMediaReturnTo: resolvedSearchParams?.nonMediaReturnTo,
    returnTo: resolvedSearchParams?.returnTo,
    fallbackPath: scopedFallbackPath,
  });

  return <FeedEntityNextPage entityType="opinion" entity={entity} fallbackBackPath={fallbackBackPath} />;
}
