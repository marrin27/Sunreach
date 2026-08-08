import { listCanonicalTrendsByTab } from "@/dataSource/canonicalTrends";
/**
 * Mock Explore timelines keyed by tab id.
 *
 * Trend entries reference existing profile handles and media fixtures consumed
 * by the Explore repository.
 *
 */
const EXPLORE_TAB_IDS = ["for-you", "international", "national", "society", "culture", "sports"];

/**
 * Explore timelines keyed by tab id, sourced from the canonical trends
 * collection via `listCanonicalTrendsByTab`. No hand-authored copy.
 *
 * @type {Record<string, { entries: Array<Object> }>}
 */
export const exploreTimelines = Object.fromEntries(
  EXPLORE_TAB_IDS.map((tabId) => [tabId, { entries: listCanonicalTrendsByTab(tabId) }])
);