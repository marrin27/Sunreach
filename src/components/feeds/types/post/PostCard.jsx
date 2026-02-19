import Post from "../../post/Post";

export default function PostCard({ post, ...props }) {
  return <Post post={post} {...props} />;
}
