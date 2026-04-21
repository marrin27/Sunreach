import { notFound } from "next/navigation";
import FeedEntityNextPage from "@/app/next/FeedEntityNextPage";
import { resolveServerRouteProps } from "@/app/next/resolveServerRouteProps";
import { resolveFeedEntity } from "@/shared/repositories/feedEntityRepository";
import { resolveDetailBackPath } from "@/app/next/feedNavigationPaths";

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

  const fallbackBackPath = resolveDetailBackPath({
    nonMediaReturnTo: resolvedSearchParams?.nonMediaReturnTo,
    returnTo: resolvedSearchParams?.returnTo,
    fallbackPath: "/home",
  });

  return <FeedEntityNextPage entityType="news" entity={entity} fallbackBackPath={fallbackBackPath} />;
}
