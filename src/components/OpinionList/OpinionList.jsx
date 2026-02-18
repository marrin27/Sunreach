import { FeedItemList } from "../FeedItemList";
import { FEED_ITEM_TYPE } from "../FeedItemCard";

export default function OpinionList(props) {
  return <FeedItemList type={FEED_ITEM_TYPE.opinion} items={props.opinions} {...props} />;
}
