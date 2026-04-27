import { notFound } from "next/navigation";
import FeedMediaNextPage from "@/app/next/routing/next/FeedMediaNextPage";
import { resolveMediaReturnPath, resolveMediaSelection } from "@/app/next/routing/next/feedMediaRouteUtils";
import { resolveServerRouteProps } from "@/app/next/routing/next/resolveServerRouteProps";
import { resolveNonMediaReturnTo } from "@/app/next/routing/next/feedNavigationPaths";
import {
  buildScopedEntityDetailPath,
  isEntityInsideScope,
  resolveScopeContext,
} from "@/app/next/routing/next/scopedRouteUtils";
import { resolveFeedEntity } from "@/app/next/repositories/feedEntityRepository";
import FeedRouteService from "@/app/next/routing/feedRouteService";

export default async function ScopedNewsMediaPhotoPage({ params, searchParams }) {
  const { params: resolvedParams, searchParams: resolvedSearchParams } = await resolveServerRouteProps({
    params,
    searchParams,
  });
  const scopeContext = resolveScopeContext(resolvedParams?.scope);
  const newsId = resolvedParams?.newsId;
  const mediaId = resolvedParams?.mediaId;
  const entity = resolveFeedEntity("news", newsId, { scopeContext });

  if (!scopeContext || !newsId || !mediaId || !entity || !isEntityInsideScope(scopeContext, entity)) {
    notFound();
  }

  const { mediaItems, activeIndex } = resolveMediaSelection({
    entityType: "news",
    entity,
    mediaId,
  });

  if (activeIndex < 0) {
    notFound();
  }

  const scopedDetailPath = buildScopedEntityDetailPath(scopeContext, "news", newsId);
  const returnPath = resolveMediaReturnPath({
    nonMediaReturnTo: resolveNonMediaReturnTo(resolvedSearchParams),
    fallbackPath:
      scopedDetailPath ??
      FeedRouteService.buildDetailPath({
        entityType: "news",
        entityId: newsId,
      }),
    entityType: "news",
    entityId: newsId,
    routeContext: scopeContext,
  });
  const search = new URLSearchParams(resolvedSearchParams ?? {}).toString();

  return (
    <FeedMediaNextPage
      entityType="news"
      entity={entity}
      mediaItems={mediaItems}
      initialActiveIndex={activeIndex}
      returnPath={returnPath}
      search={search}
    />
  );
}
