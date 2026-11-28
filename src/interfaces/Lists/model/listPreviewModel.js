import { LIST_LIMITS } from "@/features/lists/model/listLimits";
import { buildListMetaLabel } from "./listPermissionsModel";

/**
 * Indexes lists by id and caps embedded news before detail rendering.
 *
 * The cap is applied at the view-model boundary so list consumers cannot render
 * more preview/detail news than the Lists feature contract allows.
 *
 * @param {Array<object>} [lists=[]] Raw list entities.
 * @returns {Map<string, object>} Lists keyed by id, with capped `news` arrays.
 */
export function buildListsIndex(lists = []) {
  return lists.reduce((map, list) => {
    const limitedNews = Array.isArray(list.news)
      ? list.news.slice(0, LIST_LIMITS.newsMaxCount)
      : [];

    map.set(list.id, { ...list, news: limitedNews });
    return map;
  }, new Map());
}

/**
 * Formats the metadata line for a list view model.
 *
 * @param {object} list List entity.
 * @param {Function} t Translation function.
 * @returns {string} Creator, visibility, and count label.
 */
export function formatListMeta(list, t) {
  return buildListMetaLabel(list, t);
}

/**
 * Builds the preview rendering model for a list overview item.
 *
 * The media preview is suppressed for very long first news items so the
 * overview keeps text-heavy lists readable without adding extra layout chrome.
 *
 * @param {object} list List entity with a capped `news` array.
 * @param {Function} t Translation function.
 * @returns {{previewNews: object|null, previewLineClamp: number, canShowMediaPreview: boolean, metaLabel: string}}
 */
export function buildListPreviewModel(list, t) {
  const previewNews = list.preview ?? list.news?.[0] ?? null;
  const previewText = previewNews?.text ?? "";

  return {
    previewNews,
    previewLineClamp: Math.min(14, Math.max(3, Math.ceil(previewText.length / 70))),
    canShowMediaPreview: Boolean(
      (previewNews?.media || !previewNews?.video || previewNews?.links?.length) &&
        previewText.length < 650
    ),
    metaLabel: formatListMeta(list, t),
  };
}
