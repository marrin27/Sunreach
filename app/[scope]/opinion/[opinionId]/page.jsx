import { notFound } from "next/navigation";
import FeedEntityNextPage from "../../../../src/app/next/FeedEntityNextPage";
import {
  buildScopedDetailBackPath,
  isEntityInsideScope,
  resolveScopeContext,
} from "../../../../src/app/next/scopedRouteUtils";
import { resolveFeedEntity } from "../../../../src/shared/repositories/feedEntityRepository";

export default function ScopedOpinionDetailPage({ params }) {
  const scopeContext = resolveScopeContext(params?.scope);
  const opinionId = params?.opinionId;
  const entity = resolveFeedEntity("opinion", opinionId);

  if (!scopeContext || !opinionId || !entity || !isEntityInsideScope(scopeContext, entity)) {
    notFound();
  }

  const fallbackBackPath = buildScopedDetailBackPath(scopeContext, "opinion", opinionId);

  return <FeedEntityNextPage entityType="opinion" entity={entity} fallbackBackPath={fallbackBackPath} />;
}
