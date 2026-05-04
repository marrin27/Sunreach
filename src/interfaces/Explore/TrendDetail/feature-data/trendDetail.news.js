import { getCanonicalNewsEntities } from "../../../../features/feeds/repositories/feedEntityRepository";

function hashTrendSeed(value = "") {
  const normalized = String(value ?? "");
  let hash = 0;
  for (let index = 0; index < normalized.length; index += 1) {
    hash = (hash * 31 + normalized.charCodeAt(index)) % 2147483647;
  }
  return Math.abs(hash);
}

export function buildTrendNews(trend) {
  if (!trend) {
    return [];
  }

  const canonicalNews = getCanonicalNewsEntities();
  if (!canonicalNews.length) {
    return [];
  }

  const selectionSize = 3;
  const seed = hashTrendSeed(trend?.id ?? trend?.topic ?? "trend");

  return Array.from({ length: Math.min(selectionSize, canonicalNews.length) }, (_, position) => {
    const index = (seed + position) % canonicalNews.length;
    const baseNews = canonicalNews[index];

    if (!baseNews) {
      return null;
    }

    return {
      ...baseNews,
      media: position === 0 ? trend.media ?? baseNews.media ?? null : baseNews.media ?? null,
      mediaAlt: position === 0 ? trend.mediaAlt ?? baseNews.mediaAlt ?? null : baseNews.mediaAlt ?? null,
    };
  }).filter(Boolean);
}
