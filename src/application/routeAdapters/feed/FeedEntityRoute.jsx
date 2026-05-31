import { notFound } from "next/navigation";
import FeedEntityNextPage from "@/application/routeAdapters/feed/FeedEntityNextPage";
import { resolveServerRouteProps } from "@/application/routeShell/resolveServerRouteProps";
import { resolveDetailBackPathFromSearchParams } from "@/application/routeAdapters/feed/feedNavigationPaths";
import { ROUTE_PATHS } from "@/application/navigation/paths";
import { fetchFeedRouteDetail } from "@/features/feeds/repositories/feedDetailApi";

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
  let resolved = null;

  try {
    resolved = await fetchFeedRouteDetail({ scope, ownerSlug, feedType, publicId });
  } catch (error) {
    if (process.env.NODE_ENV !== "production") {
      console.error("Failed to resolve feed detail route", error);
    }
    notFound();
  }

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
