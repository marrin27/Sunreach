import PostComments from "../Post/PostComments/PostComments";
import { PostThreadProvider } from "../../shared/contexts/PostThreadContext";

export default function FeedItemComments({
  comments = [],
  threadContextValue,
  useThreadProvider = false,
  ...props
}) {
  const content = <PostComments comments={comments} {...props} />;

  if (useThreadProvider) {
    return <PostThreadProvider value={threadContextValue}>{content}</PostThreadProvider>;
  }

  return content;
}
