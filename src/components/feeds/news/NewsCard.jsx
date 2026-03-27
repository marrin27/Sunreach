import newsConfig, { buildNewsFeedItem } from "./news.config";
import FeedItemCard from "../feedCard/FeedItemCard";

export default function NewsCard({ news, onSelect, ...props }) {
  const mappedNews = buildNewsFeedItem(news);

  return (
    <FeedItemCard
      item={news}
      feedItem={mappedNews}
      config={newsConfig}
      onSelect={onSelect}
      {...props}
    />
  );
}
