import { notFound } from "next/navigation";
import FeedEntityNextPage from "@/platform/next/routing/next/FeedEntityNextPage";
import {
  buildScopedDetailBackPath,
  isEntityInsideScope,
  resolveScopeContext,
} from "@/platform/next/routing/next/scopedRouteUtils";
import { resolveServerRouteProps } from "@/platform/next/routing/next/resolveServerRouteProps";
import { resolveFeedEntity } from "@/app/next/repositories/feedEntityRepository";
import { resolveDetailBackPathFromSearchParams } from "@/platform/next/routing/next/feedNavigationPaths";

export default async function ScopedNewsDetailPage({ params, searchParams }) {
  const { params: resolvedParams, searchParams: resolvedSearchParams } = await resolveServerRouteProps({
    params,
    searchParams,
  });

  const scopeContext = resolveScopeContext(resolvedParams?.scope);
  const newsId = resolvedParams?.newsId;
  const entity = resolveFeedEntity("news", newsId, { scopeContext });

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
    />
  );
}
