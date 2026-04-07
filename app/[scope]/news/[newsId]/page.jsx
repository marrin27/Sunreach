import { notFound } from "next/navigation";
import FeedEntityNextPage from "../../../../src/app/next/FeedEntityNextPage";
import {
  buildScopedDetailBackPath,
  isEntityInsideScope,
  resolveScopeContext,
} from "../../../../src/app/next/scopedRouteUtils";
import { resolveFeedEntity } from "../../../../src/shared/repositories/feedEntityRepository";

export default function ScopedNewsDetailPage({ params }) {
  const scopeContext = resolveScopeContext(params?.scope);
  const newsId = params?.newsId;
  const entity = resolveFeedEntity("news", newsId);

  if (!scopeContext || !newsId || !entity || !isEntityInsideScope(scopeContext, entity)) {
    notFound();
  }

  const fallbackBackPath = buildScopedDetailBackPath(scopeContext, "news", newsId);

  return <FeedEntityNextPage entityType="news" entity={entity} fallbackBackPath={fallbackBackPath} />;
}
