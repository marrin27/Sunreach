import postConfig from "../../config/post.config";
import FeedDetailPanel from "../../detailPanel/FeedDetailPanel";

export default function PostDetailPanel({ post, ...props }) {
  return <FeedDetailPanel item={post} config={postConfig} {...props} />;
}
