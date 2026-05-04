import { useMemo } from "react";
import { useI18n } from "../../../contexts/I18nContext";
import { buildNewsFeedItem, createNewsCardConfig } from "./newsFeedAdapter";
import FeedItemCard from "../feedCard/FeedItemCard";

export default function NewsCard({ news, ...props }) {
  const { t } = useI18n();
  const newsConfig = useMemo(() => createNewsCardConfig(t), [t]);
  const mappedNews = buildNewsFeedItem(news);

  return (
    <FeedItemCard
      item={news}
      feedItem={mappedNews}
      config={newsConfig}
      {...props}
    />
  );
}
