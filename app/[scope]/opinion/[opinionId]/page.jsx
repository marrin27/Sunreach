import { notFound } from "next/navigation";
import FeedEntityNextPage from "../../../../src/app/next/FeedEntityNextPage";
import {
  buildScopedDetailBackPath,
  isEntityInsideScope,
  resolveScopeContext,
} from "../../../../src/app/next/scopedRouteUtils";
import { resolveFeedEntity } from "../../../../src/shared/repositories/feedEntityRepository";
import { resolveSafeReturnPath } from "../../../../src/shared/navigation/nextNavigationContract";

export default function ScopedOpinionDetailPage({ params, searchParams }) {
  const scopeContext = resolveScopeContext(params?.scope);
  const opinionId = params?.opinionId;
  const entity = resolveFeedEntity("opinion", opinionId);

  if (!scopeContext || !opinionId || !entity || !isEntityInsideScope(scopeContext, entity)) {
    notFound();
  }

  const scopedFallbackPath = buildScopedDetailBackPath(scopeContext, "opinion", opinionId);
  const fallbackBackPath = resolveSafeReturnPath(searchParams?.returnTo, scopedFallbackPath);

  return <FeedEntityNextPage entityType="opinion" entity={entity} fallbackBackPath={fallbackBackPath} />;
}
