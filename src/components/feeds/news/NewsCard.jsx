import { useMemo } from "react";
import { useI18n } from "../../../contexts/I18nContext";
import { buildNewsFeedItem, createNewsCardConfig } from "./newsFeedAdapter";
import FeedItemCard from "../feedCard/FeedItemCard";

/**
 * Adapts a canonical news entity into the generic feed card renderer.
 *
 * This wrapper keeps news-specific mapping and i18n-backed config creation
 * close to the news domain while allowing the generic card to stay type-agnostic.
 *
 * @param {Object} props
 * @param {Object} props.news Canonical news entity.
 * @returns {JSX.Element}
 */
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
