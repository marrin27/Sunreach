import { notFound } from "next/navigation";
import FeedEntityNextPage from "@/app/next/FeedEntityNextPage";
import { resolveFeedEntity } from "@/shared/repositories/feedEntityRepository";
import { resolveSafeReturnPath } from "@/shared/navigation/nextNavigationContract";

export default function NewsDetailPage({ params, searchParams }) {
  const newsId = params?.newsId;
  const entity = resolveFeedEntity("news", newsId);

  if (!newsId || !entity) {
    notFound();
  }

  const fallbackBackPath = resolveSafeReturnPath(searchParams?.returnTo, "/home");

  return <FeedEntityNextPage entityType="news" entity={entity} fallbackBackPath={fallbackBackPath} />;
}
