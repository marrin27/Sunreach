import FeedMediaRoute from "@/application/routeAdapters/feed/FeedMediaRoute";

export default function ForumFeedMediaPage({ params, searchParams }) {
  return <FeedMediaRoute scope="f" params={params} searchParams={searchParams} />;
}
