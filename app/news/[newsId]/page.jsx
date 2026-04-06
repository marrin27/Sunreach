import { notFound } from "next/navigation";
import FeedEntityNextPage from "../../../src/app/next/FeedEntityNextPage";
import { resolveFeedEntity } from "../../../src/shared/repositories/feedEntityRepository";

export default function NewsDetailPage({ params }) {
  const newsId = params?.newsId;
  const entity = resolveFeedEntity("news", newsId);

  if (!newsId || !entity) {
    notFound();
  }

  return <FeedEntityNextPage entityType="news" entity={entity} />;
}
