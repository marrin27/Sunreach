import { LIST_LIMITS } from "../../features/lists/feature-data/listLimits";
import { buildListMetaLabel } from "./listActions.helpers";

export function buildListsIndex(lists = []) {
  return lists.reduce((map, list) => {
    const limitedNews = Array.isArray(list.news)
      ? list.news.slice(0, LIST_LIMITS.newsMaxCount)
      : [];

    map.set(list.id, { ...list, news: limitedNews });
    return map;
  }, new Map());
}

export function formatListMeta(list, t) {
  return buildListMetaLabel(list, t);
}

export function buildListPreviewModel(list, t) {
  const previewNews = list.news?.[0] ?? null;
  const previewText = previewNews?.text ?? "";

  return {
    previewNews,
    previewLineClamp: Math.min(14, Math.max(3, Math.ceil(previewText.length / 70))),
    canShowMediaPreview: Boolean(
      (previewNews?.media || previewNews?.video || previewNews?.links?.length) &&
        previewText.length < 650
    ),
    metaLabel: formatListMeta(list, t),
  };
}
