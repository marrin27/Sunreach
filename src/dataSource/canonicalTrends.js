import trendsCollection from "@docs/mongodb-model/collections/trends.json";

const canonicalTrendsByTab = trendsCollection.reduce((acc, trend) => {
  const list = acc.get(trend.tabId) ?? [];
  list.push(trend);
  acc.set(trend.tabId, list);
  return acc;
}, new Map());

function formatMentionsLabel(trend) {
  if (trend.activityLabel) return trend.activityLabel;
  if (typeof trend.mentionsCount !== "number") return "";
  const displayValue = (trend.mentionsCount / 1000).toLocaleString("es-ES", { maximumFractionDigits: 1 });
  return `${displayValue} mil ${trend.mentionsUnit ?? "menciones"}`;
}

export function adaptCanonicalTrendToMockTrend(trend = {}) {
  return {
    id: trend._id,
    topic: trend.topic,
    description: trend.description,
    media: trend.media ?? undefined,
    mediaAlt: trend.mediaAlt ?? undefined,
    activity: formatMentionsLabel(trend),
    mentionsCount: trend.mentionsCount,
    voices: trend.voices ?? [],
  };
}

export function listCanonicalTrendsByTab(tabId) {
  return (canonicalTrendsByTab.get(tabId) ?? [])
    .slice()
    .sort((a, b) => a.order - b.order)
    .map(adaptCanonicalTrendToMockTrend);
}