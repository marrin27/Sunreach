import { getExploreParaTiTopTrends } from "../../../features/explore/repositories/explore.repository";
import { LISTS_FEATURED_SOURCES } from "../../../features/lists/repositories/lists.repository";

/**
 * Trend rail data for Settings, hydrated from Explore repository data.
 *
 * @type {Array<Object>}
 */
export const SETTINGS_TRENDS = getExploreParaTiTopTrends();

/**
 * Featured profile rail data for Settings.
 *
 * @type {Array<Object>}
 */
export const SETTINGS_FEATURED_SOURCES = LISTS_FEATURED_SOURCES;
