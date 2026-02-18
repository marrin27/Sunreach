import { FeedItemList } from "../FeedItemList";
import { FEED_ITEM_TYPE } from "../FeedItemCard";

export default function PostList(props) {
  return <FeedItemList type={FEED_ITEM_TYPE.post} items={props.posts} {...props} />;
}
