import newsConfig from "./news.config";
import FeedDetailPanel from "../detailPanel/FeedDetailPanel";

export default function NewsDetailPanel({ news, ...props }) {
  return <FeedDetailPanel item={news} config={newsConfig} {...props} />;
}
