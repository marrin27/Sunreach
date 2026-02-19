import FeedDetailPanel from "../../detailPanel/FeedDetailPanel";

export default function PostDetailPanel({ post, ...props }) {
  return <FeedDetailPanel post={post} {...props} />;
}
