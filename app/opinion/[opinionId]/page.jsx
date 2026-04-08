import { notFound } from "next/navigation";
import FeedEntityNextPage from "@/app/next/FeedEntityNextPage";
import { resolveServerRouteProps } from "@/app/next/resolveServerRouteProps";
import { resolveFeedEntity } from "@/shared/repositories/feedEntityRepository";
import { resolveSafeReturnPath } from "@/shared/navigation/nextNavigationContract";

export default async function OpinionDetailPage({ params, searchParams }) {
  const { params: resolvedParams, searchParams: resolvedSearchParams } = await resolveServerRouteProps({
    params,
    searchParams,
  });
  const opinionId = resolvedParams?.opinionId;
  const entity = resolveFeedEntity("opinion", opinionId);

  if (!opinionId || !entity) {
    notFound();
  }

  const fallbackBackPath = resolveSafeReturnPath(resolvedSearchParams?.returnTo, "/home");

  return <FeedEntityNextPage entityType="opinion" entity={entity} fallbackBackPath={fallbackBackPath} />;
}
