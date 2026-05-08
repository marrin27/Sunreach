import { notFound } from "next/navigation";
import FeedEntityNextPage from "@/application/routeAdapters/feed/FeedEntityNextPage";
import {
  buildScopedDetailBackPath,
  isEntityInsideScope,
  resolveScopeContext,
} from "@/application/routeAdapters/scope/scopedRouteUtils";
import { resolveServerRouteProps } from "@/application/routeShell/resolveServerRouteProps";
import { resolveFeedEntity } from "@/features/feeds/repositories/feedEntityRepository";
import { resolveDetailBackPathFromSearchParams } from "@/application/routeAdapters/feed/feedNavigationPaths";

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
