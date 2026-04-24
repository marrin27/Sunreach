import { notFound } from "next/navigation";
import FeedEntityNextPage from "@/platform/next/routing/next/FeedEntityNextPage";
import { resolveServerRouteProps } from "@/platform/next/routing/next/resolveServerRouteProps";
import { resolveFeedEntity } from "@/app/next/repositories/feedEntityRepository";
import { resolveDetailBackPathFromSearchParams } from "@/platform/next/routing/next/feedNavigationPaths";

export default async function NewsDetailPage({ params, searchParams }) {
  const { params: resolvedParams, searchParams: resolvedSearchParams } = await resolveServerRouteProps({
    params,
    searchParams,
  });
  const newsId = resolvedParams?.newsId;
  const entity = resolveFeedEntity("news", newsId);

  if (!newsId || !entity) {
    notFound();
  }

  const fallbackBackPath = resolveDetailBackPathFromSearchParams(resolvedSearchParams, "/home");

  return <FeedEntityNextPage entityType="news" entity={entity} fallbackBackPath={fallbackBackPath} />;
}
