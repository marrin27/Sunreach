/**
 * Explore tab identifiers shared by the data layer and the UI configuration.
 *
 * The backend tab ids are the contract: `for-you`, `sports`, `culture`, `tech`,
 * `business`, `health` and `world`. Keeping one source of truth prevents the
 * repository grouping timelines for tabs the UI never renders.
 *
 * @type {ReadonlyArray<string>}
 */
export const EXPLORE_TAB_IDS = Object.freeze([
  "for-you",
  "sports",
  "culture",
  "tech",
  "business",
  "health",
  "world",
]);

/**
 * Builds empty Explore timelines keyed by tab id.
 *
 * @returns {Record<string, { entries: Array<Object> }>} Empty timelines.
 */
export function createEmptyExploreTimelines() {
  return Object.fromEntries(EXPLORE_TAB_IDS.map((tabId) => [tabId, { entries: [] }]));
}