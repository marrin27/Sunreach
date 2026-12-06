import { formatNumber } from "@/utils/numbers";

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

const LOCALE_MAP = { es: "es-ES", en: "en-US", fr: "fr-FR" };
const ACTIVITY_UNIT_KEYS = {
  mentions: "mentions",
  menciones: "mentions",
  updates: "updates",
  actualizaciones: "updates",
};

/**
 * Exported frontend helper for formatTrendActivityLabel.
 * @returns {*} Module-specific result.
 */
export function formatTrendActivityLabel({ count, unit = "mentions", locale, t }) {
  if (count === null || count === undefined || count === "") return "";
  const numericCount = typeof count === "number" ? count : Number(count);
  if (!Number.isFinite(numericCount)) return "";

  const localizedLocale = LOCALE_MAP[locale] ?? locale ?? "es-ES";
  const value = formatNumber(numericCount, { locale: localizedLocale });
  const unitKey = ACTIVITY_UNIT_KEYS[String(unit).toLowerCase()] ?? "mentions";

  return t(
    `trends.activity_${numericCount === 1 ? "one" : "other"}`,
    {
      count: numericCount,
      value,
      unit: t(
        `trends.units.${unitKey}_${numericCount === 1 ? "one" : "other"}`,
        {},
        unitKey
      ),
    },
    `${value} ${unit}`
  );
}

const TREND_AGE_HOURS = {
  "time.ago.eightHours": 8,
  "time.ago.sixHours": 6,
  "time.ago.fiveHours": 5,
  "time.ago.threeHours": 3,
  "time.ago.twoHours": 2,
  "time.ago.oneHour": 1,
  "time.ago.fortyFiveMinutes": 0.75,
  "time.ago.thirtyMinutes": 0.5,
};

/**
 * Exported frontend helper for resolveTrendUpdatedAt.
 * @returns {*} Module-specific result.
 */
export function resolveTrendUpdatedAt(trend, position = 0, now = Date.now()) {
  if (trend?.updatedAt || trend?.lastUpdatedAt) {
    return trend.updatedAt ?? trend.lastUpdatedAt;
  }

  const sinceLabelKey = getTrendSinceLabelKey(trend, position);
  const ageHours = TREND_AGE_HOURS[sinceLabelKey] ?? 1;
  return new Date(now - ageHours * 60 * 60 * 1000).toISOString();
}

/**
 * Resolves a trend age label key, falling back to deterministic defaults.
 *
 * @param {object|null} trend Trend entity.
 * @param {number} [position=0] Trend position in the list.
 * @returns {string} Translation key for the trend age label.
 */
export function getTrendSinceLabelKey(trend, position = 0) {
  if (!trend) {
    return "time.ago.oneHour";
  }

  if (trend.sinceLabelKey) {
    return trend.sinceLabelKey;
  }

  return DEFAULT_SINCE_LABELS_KEYS[position % DEFAULT_SINCE_LABELS_KEYS.length];
}

/**
 * Builds detail narrative paragraphs for a trend.
 *
 * Repository trends may provide explicit narrative copy. When they do not, this
 * helper derives a consistent fallback from the trend description.
 *
 * @param {object|null} trend Trend entity.
 * @returns {Array<string>} Narrative paragraphs.
 */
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

  const topic = trend.topic ?? "the trend";
  const extended = `${base} Redacciones especializadas y organismos consultados aportan detalles contrastados sobre ${topic.toLowerCase()}.`;

  return [extended];
}

/**
 * Finds a trend across Explore timelines.
 *
 * @param {object} timelines Timeline map.
 * @param {string} trendId Trend id to find.
 * @returns {object|null} Timeline id, index, and trend entity when found.
 */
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
