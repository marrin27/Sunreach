import { useMemo } from "react";
import { useI18n } from "../../../shared/contexts/I18nContext";
import { buildNewsFeedItem, createNewsCardConfig } from "./news.config";
import FeedItemCard from "../feedCard/FeedItemCard";

export default function NewsCard({ news, ...props }) {
  const { t } = useI18n();
  const newsConfig = useMemo(() => createNewsCardConfig(t), [t]);
  const mappedNews = buildNewsFeedItem(news);
  const cardProps = { ...props };
  delete cardProps.onSelect;
  delete cardProps.onOpenDiscussion;

  return (
    <FeedItemCard
      item={news}
      feedItem={mappedNews}
      config={newsConfig}
      {...cardProps}
    />
  );
}
