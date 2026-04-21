import { notFound } from "next/navigation";
import FeedEntityNextPage from "@/shared/routing/next/FeedEntityNextPage";
import {
  buildScopedDetailBackPath,
  isEntityInsideScope,
  resolveScopeContext,
} from "@/shared/routing/next/scopedRouteUtils";
import { resolveServerRouteProps } from "@/shared/routing/next/resolveServerRouteProps";
import { resolveFeedEntity } from "@/shared/repositories/feedEntityRepository";
import { resolveDetailBackPathFromSearchParams } from "@/shared/routing/next/feedNavigationPaths";

export default async function ScopedNewsDetailPage({ params, searchParams }) {
  const { params: resolvedParams, searchParams: resolvedSearchParams } = await resolveServerRouteProps({
    params,
    searchParams,
  });

  const scopeContext = resolveScopeContext(resolvedParams?.scope);
  const newsId = resolvedParams?.newsId;
  const entity = resolveFeedEntity("news", newsId);

  if (!scopeContext || !newsId || !entity || !isEntityInsideScope(scopeContext, entity)) {
    notFound();
  }

  const scopedFallbackPath = buildScopedDetailBackPath(scopeContext, "news", newsId);
  const fallbackBackPath = resolveDetailBackPathFromSearchParams(resolvedSearchParams, scopedFallbackPath);

  return (
    <FeedEntityNextPage
      entityType="news"
      entity={entity}
      fallbackBackPath={fallbackBackPath}
      nonMediaReturnTo={nonMediaReturnTo}
    />
  );
}