import { notFound } from "next/navigation";
import FeedMediaNextPage from "@/platform/next/routing/next/FeedMediaNextPage";
import { resolveMediaReturnPath, resolveMediaSelection } from "@/platform/next/routing/next/feedMediaRouteUtils";
import { resolveServerRouteProps } from "@/platform/next/routing/next/resolveServerRouteProps";
import { resolveNonMediaReturnTo } from "@/platform/next/routing/next/feedNavigationPaths";
import {
  buildScopedEntityDetailPath,
  isEntityInsideScope,
  resolveScopeContext,
} from "@/platform/next/routing/next/scopedRouteUtils";
import { resolveFeedEntity } from "@/app/next/repositories/feedEntityRepository";

export default async function ScopedOpinionMediaPhotoPage({ params, searchParams }) {
  const { params: resolvedParams, searchParams: resolvedSearchParams } = await resolveServerRouteProps({
    params,
    searchParams,
  });
  const scopeContext = resolveScopeContext(resolvedParams?.scope);
  const opinionId = resolvedParams?.opinionId;
  const mediaId = resolvedParams?.mediaId;
  const entity = resolveFeedEntity("opinion", opinionId, { scopeContext });

  if (!scopeContext || !opinionId || !mediaId || !entity || !isEntityInsideScope(scopeContext, entity)) {
    notFound();
  }

  const { mediaItems, activeIndex } = resolveMediaSelection({
    entityType: "opinion",
    entity,
    mediaId,
  });

  if (activeIndex < 0) {
    notFound();
  }

  const scopedDetailPath = buildScopedEntityDetailPath(scopeContext, "opinion", opinionId);
  const returnPath = resolveMediaReturnPath({
    nonMediaReturnTo: resolveNonMediaReturnTo(resolvedSearchParams),
    fallbackPath: scopedDetailPath ?? `/opinion/${encodeURIComponent(opinionId)}`,
    entityType: "opinion",
    entityId: opinionId,
    routeContext: scopeContext,
  });
  const search = new URLSearchParams(resolvedSearchParams ?? {}).toString();

  return (
    <FeedMediaNextPage
      entityType="opinion"
      entity={entity}
      mediaItems={mediaItems}
      initialActiveIndex={activeIndex}
      returnPath={returnPath}
      search={search}
    />
  );
}
