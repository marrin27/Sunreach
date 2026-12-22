import { useMemo } from "react";
import { useI18n } from "@/i18n/I18nContext";
import { buildNewsPostItem, createNewsCardConfig } from "./newsPostAdapter";
import PostCard from "../postCard/PostCard";

/**
 * Adapts a canonical news entity into the generic post card renderer.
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
  const mappedNews = buildNewsPostItem(news);

  return (
    <PostCard
      item={news}
      postItem={mappedNews}
      config={newsConfig}
      {...props}
    />
  );
}
