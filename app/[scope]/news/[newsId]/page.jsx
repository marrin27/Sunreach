import { notFound } from "next/navigation";
import FeedEntityNextPage from "../../../../src/app/next/FeedEntityNextPage";
import {
  buildScopedDetailBackPath,
  isEntityInsideScope,
  resolveScopeContext,
} from "../../../../src/app/next/scopedRouteUtils";
import { resolveFeedEntity } from "../../../../src/shared/repositories/feedEntityRepository";
import { resolveSafeReturnPath } from "../../../../src/shared/navigation/nextNavigationContract";

export default function ScopedNewsDetailPage({ params, searchParams }) {
  const scopeContext = resolveScopeContext(params?.scope);
  const newsId = params?.newsId;
  const entity = resolveFeedEntity("news", newsId);

  if (!scopeContext || !newsId || !entity || !isEntityInsideScope(scopeContext, entity)) {
    notFound();
  }

  const scopedFallbackPath = buildScopedDetailBackPath(scopeContext, "news", newsId);
  const fallbackBackPath = resolveSafeReturnPath(searchParams?.returnTo, scopedFallbackPath);

  return <FeedEntityNextPage entityType="news" entity={entity} fallbackBackPath={fallbackBackPath} />;
}
