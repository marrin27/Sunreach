const DEFAULT_SINCE_LABELS_KEYS = [
  "time.ago.eightHours",
  "time.ago.sixHours",
  "time.ago.fiveHours",
  "time.ago.threeHours",
  "time.ago.twoHours",
  "time.ago.oneHour",
  "time.ago.fortyFiveMinutes",
  "time.ago.thirtyMinutes",
];

export function getTrendSinceLabelKey(trend, position = 0) {
  if (!trend) {
    return "time.ago.oneHour";
  }

  if (trend.sinceLabelKey) {
    return trend.sinceLabelKey;
  }

  return DEFAULT_SINCE_LABELS_KEYS[position % DEFAULT_SINCE_LABELS_KEYS.length];
}

export function buildTrendDetailNarrative(trend) {
  if (!trend) {
    return [];
  }

  if (Array.isArray(trend.detailNarrative) && trend.detailNarrative.length > 0) {
    return trend.detailNarrative;
  }

  const base = trend.longDescription ?? trend.description ?? "";
  if (!base) {
    return [];
  }

  const topic = trend.topic ?? "la tendencia";
  const extended = `${base} Redacciones especializadas y organismos consultados aportan detalles contrastados sobre ${topic.toLowerCase()}.`;
  const callToAction = `Los equipos de verificacion del medio siguen monitorizando fuentes oficiales para mantener al dia cada novedad sobre ${topic.toLowerCase()}.`;

  return [extended, callToAction];
}

export function findTrendById(timelines, trendId) {
  for (const [timelineId, timeline] of Object.entries(timelines)) {
    const index = timeline.entries.findIndex((entry) => entry.id === trendId);
    if (index !== -1) {
      return {
        timelineId,
        index,
        trend: timeline.entries[index],
      };
    }
  }

  return null;
}
