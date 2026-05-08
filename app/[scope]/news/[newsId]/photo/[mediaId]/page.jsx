import { notFound } from "next/navigation";
import FeedMediaNextPage from "@/application/routeAdapters/feed/FeedMediaNextPage";
import { resolveMediaReturnPath, resolveMediaSelection } from "@/application/routeAdapters/feed/feedMediaRouteUtils";
import { resolveServerRouteProps } from "@/application/routeShell/resolveServerRouteProps";
import { resolveNonMediaReturnTo } from "@/application/routeAdapters/feed/feedNavigationPaths";
import {
  buildScopedEntityDetailPath,
  isEntityInsideScope,
  resolveScopeContext,
} from "@/application/routeAdapters/scope/scopedRouteUtils";
import { resolveFeedEntity } from "@/features/feeds/repositories/feedEntityRepository";
import FeedRouteService from "@/features/feeds/routing/feedRouteService";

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
