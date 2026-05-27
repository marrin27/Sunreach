import { notFound } from "next/navigation";
import FeedEntityNextPage from "@/application/routeAdapters/feed/FeedEntityNextPage";
import { resolveServerRouteProps } from "@/application/routeShell/resolveServerRouteProps";
import { resolveDetailBackPathFromSearchParams } from "@/application/routeAdapters/feed/feedNavigationPaths";
import { ROUTE_PATHS } from "@/application/navigation/paths";
import { resolveFeedRouteEntity } from "@/features/feeds/repositories/feedDocumentRepository";

/**
 * Common resolver for canonical feed detail routes.
 *
 * It owns the `/u|f/{ownerSlug}/{news|opinion}/{publicId}` contract so route
 * files stay thin and validation is identical for user and forum containers.
 */
export default async function FeedEntityRoute({ scope, params, searchParams }) {
  const { params: resolvedParams, searchParams: resolvedSearchParams } = await resolveServerRouteProps({
    params,
    searchParams,
  });

  const ownerSlug = resolvedParams?.ownerSlug;
  const feedType = resolvedParams?.feedType;
  const publicId = resolvedParams?.publicId;
  const resolved = resolveFeedRouteEntity({ scope, ownerSlug, feedType, publicId });

  if (!resolved) {
    notFound();
  }

  const fallbackBackPath = resolveDetailBackPathFromSearchParams(
    resolvedSearchParams,
    ROUTE_PATHS.home
  );

  return (
    <FeedEntityNextPage
      entityType={resolved.entityType}
      entity={resolved.entity}
      fallbackBackPath={fallbackBackPath}
    />
  );
}
