import { notFound } from "next/navigation";
import FeedEntityNextPage from "@/app/next/FeedEntityNextPage";
import {
  buildScopedDetailBackPath,
  isEntityInsideScope,
  resolveScopeContext,
} from "@/app/next/scopedRouteUtils";
import { resolveFeedEntity } from "@/shared/repositories/feedEntityRepository";
import { resolveSafeReturnPath } from "@/shared/navigation/nextNavigationContract";

export default async function ScopedNewsDetailPage({ params, searchParams }) {
  const resolvedParams = await params;
  const scopeContext = resolveScopeContext(resolvedParams?.scope);
  const newsId = resolvedParams?.newsId;
  const entity = resolveFeedEntity("news", newsId);

  if (!scopeContext || !newsId || !entity || !isEntityInsideScope(scopeContext, entity)) {
    notFound();
  }

  const scopedFallbackPath = buildScopedDetailBackPath(scopeContext, "news", newsId);
  const fallbackBackPath = resolveSafeReturnPath(searchParams?.returnTo, scopedFallbackPath);

  return <FeedEntityNextPage entityType="news" entity={entity} fallbackBackPath={fallbackBackPath} />;
}
