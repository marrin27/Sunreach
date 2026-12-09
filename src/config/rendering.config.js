/**
 * Maximum number of items rendered by each screen.
 *
 * These are rendering caps for the data a screen already holds, not page
 * sizes: see `pagination.config.js` for how many items are requested.
 */
export const RENDER_LIMITS = Object.freeze({
  /** News cards rendered in the Home feed. */
  homeNewsMax: 50,
  /** Trending topics listed in Explore. */
  trendItemsMax: 10,
  /** News cards rendered in a trend detail. */
  trendDetailMaxNews: 50,
  /** News cards rendered in search results. */
  searchResultsMaxNews: 50,
  /** Characters of news text kept for Home cards. */
  newsTextMaxLength: 280,
});
