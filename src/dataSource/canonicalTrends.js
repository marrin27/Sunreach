import trendsCollection from "@docs/mongodb-model/collections/trends.json";

const canonicalTrendsByTab = trendsCollection.reduce((acc, trend) => {
  const list = acc.get(trend.tabId) ?? [];
  list.push(trend);
  acc.set(trend.tabId, list);
  return acc;
}, new Map());

export function adaptCanonicalTrendToMockTrend(trend = {}) {
  return {
    id: trend._id,
    topic: trend.topic,
    description: trend.description,
    media: trend.media ?? undefined,
    mediaAlt: trend.mediaAlt ?? undefined,
    activity: trend.activityLabel ?? null,
    mentionsCount: trend.mentionsCount,
    mentionsUnit: trend.mentionsUnit ?? "mentions",
    voices: trend.voices ?? [],
  };
}

export function listCanonicalTrendsByTab(tabId) {
  return (canonicalTrendsByTab.get(tabId) ?? [])
    .slice()
    .sort((a, b) => a.order - b.order)
    .map(adaptCanonicalTrendToMockTrend);
}