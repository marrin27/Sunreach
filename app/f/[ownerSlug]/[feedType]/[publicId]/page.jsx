import FeedEntityRoute from "@/application/routeAdapters/feed/FeedEntityRoute";

export default function ForumFeedDetailPage({ params, searchParams }) {
  return <FeedEntityRoute scope="f" params={params} searchParams={searchParams} />;
}
