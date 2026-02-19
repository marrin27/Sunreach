import PostActions from "../Post/PostActions/PostActions";

export default function FeedItemActions({ item, stats, ...props }) {
  return <PostActions post={item} stats={stats ?? item?.stats} {...props} />;
}
