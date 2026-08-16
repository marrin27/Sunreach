/**
 * Route builders for constructing navigation paths across the application.
 * 
 * This module provides functions to build complete route paths with query parameters
 * for all major views and navigation scenarios. Each builder function returns a
 * properly formatted pathname that can be used by the client router.
 * 
 * Base routes are defined in paths.js. Feed entity routes are managed by
 * FeedRouteService. This module combines these pieces into complete navigation paths.
 * 
 * All functions handle null/undefined values gracefully and return sensible defaults.
 * Query parameters are encoded using buildRouteQueryString.
 * 
 * @example
 * // Navigate to home feed with specific tab
 * const path = buildHomeFeedPath('trending');
 * router.push(path);
 * 
 * // Navigate to history with news detail
 * const historyPath = buildHistoryNewsDetailPath(newsId, {
 *   tabId: 'news',
 *   commentId: commentId,
 * });
 */
import { ROUTE_PATHS } from "./paths";
import { getNavigationPath } from "@/application/navigation/sections";
import { buildRouteQueryString } from "@/application/routing/textTokens";
import { normalizeHomeFeedTab } from "@/application/routing/tabs/homeFeedTabs";
import { normalizeForumsTab } from "@/application/routing/tabs/forumsTabs";

/**
 * Strips leading `@` characters from a profile handle for use in a route path.
 *
 * @param {string} handle - User handle (with or without @).
 * @returns {string} Handle without leading @ characters.
 */
function normalizeProfileHandleForPath(handle) {
  return String(handle).replace(/^@+/, "");
}

/**
 * Gets the navigation path for a given section label.
 * Delegates to the navigation registry for section-to-path mapping.
 * @param {string} sectionLabel - Section name/label from navigation registry
 * @returns {string} Route path for the section
 */
export function getPathForSection(sectionLabel) {
  return getNavigationPath(sectionLabel);
}

/**
 * Builds the route path for a user profile page.
 * Normalizes the handle (removes leading @ symbols and applies lowercase conversion).
 * @param {string} [handle] - User handle (with or without @)
 * @returns {string} Route path to profile or home if handle is invalid
 * @example
 * buildProfilePath('@username') // => '/@username'
 * buildProfilePath('username')  // => '/@username'
 * buildProfilePath(null)        // => '/home'
 */
export function buildProfilePath(handle) {
  if (!handle) return ROUTE_PATHS.home;
  const clean = normalizeProfileHandleForPath(handle);;
  return ROUTE_PATHS.profile(clean);
}

/**
 * Builds the route path for home feed with optional tab selection.
 * @param {string} [feedTabId] - Feed tab identifier (e.g., 'following', 'trending')
 * @returns {string} Route path to home feed or specific tab
 */
export function buildHomeFeedPath(feedTabId) {
  const normalizedFeedTab = normalizeHomeFeedTab(feedTabId);
  return ROUTE_PATHS.homeTab(normalizedFeedTab);
}

/**
 * Builds the route path for a specific user profile tab.
 * @param {string} handle - User handle (with or without @)
 * @param {string} [tabId] - Tab identifier (e.g., 'news', 'replies', 'media')
 * @returns {string} Route path to profile or home if handle is invalid
 */
export function buildProfileTabPath(handle, tabId) {
  if (!handle) return ROUTE_PATHS.home;
  const clean = normalizeProfileHandleForPath(handle);
  return tabId ? ROUTE_PATHS.profileTab(clean, tabId) : ROUTE_PATHS.profile(clean);
}

/**
 * Builds the route path for notifications with optional tab selection.
 * @param {string} [tabId] - Notification tab identifier
 * @returns {string} Route path to notifications
 */
export function buildNotificationsTabPath(tabId) {
  return tabId ? ROUTE_PATHS.notificationsTab(tabId) : ROUTE_PATHS.notifications;
}

/**
 * Builds the route path for history with optional tab selection.
 * @param {string} [tabId] - History tab identifier (e.g., 'news', 'people', 'direct')
 * @returns {string} Route path to history
 */
export function buildHistoryTabPath(tabId) {
  return tabId ? ROUTE_PATHS.historyTab(tabId) : ROUTE_PATHS.history;
}

/**
 * Builds the route path to a specific news item in history with optional detail view.
 * Supports opening news detail panels with optional conversation mode or comment selection.
 * @param {string} newsId - The news item identifier
 * @param {Object} [options] - Configuration for detail view
 * @param {string} [options.tabId='news'] - History tab to remain in
 * @param {string} [options.conversation] - Conversation mode identifier
 * @param {string} [options.commentId] - Specific comment to open/highlight
 * @returns {string} Route path with query parameters
 */
export function buildHistoryNewsDetailPath(newsId, options = {}) {
  const basePath = buildHistoryTabPath(options.tabId ?? "news");
  const queryString = buildRouteQueryString(
    {
      newsId: newsId ?? null,
      conversation: options.conversation ?? null,
      commentId: options.commentId ?? null,
    },
    { textParamKeys: ["newsId", "conversation", "commentId"] }
  );

  return queryString ? `${basePath}?${queryString}` : basePath;
}

function buildSearchLikePath(basePath, searchId, options = {}) {
  const normalizedQuery = String(searchId ?? "").trim();
  const queryParams = options?.queryParams && typeof options.queryParams === "object"
    ? options.queryParams
    : {};

  const queryString = buildRouteQueryString(
    {
      ...(normalizedQuery ? { q: normalizedQuery } : {}),
      ...queryParams,
    },
    { textParamKeys: ["q"] }
  );

  return queryString ? `${basePath}?${queryString}` : basePath;
}

/**
 * Builds the route path for global search results.
 * @param {string} searchId - Search query string
 * @param {Object} [options] - Additional options
 * @param {Object} [options.queryParams] - Extra query parameters to include
 * @returns {string} Route path to search results with query
 */
export function buildSearchResultsPath(searchId, options = {}) {
  return buildSearchLikePath(ROUTE_PATHS.search, searchId, options);
}

/**
 * Builds the route path for forums-scoped search.
 * @param {string} searchId - Search query string within forums
 * @param {Object} [options] - Additional options
 * @param {Object} [options.queryParams] - Extra query parameters to include
 * @returns {string} Route path to forum search results
 */
export function buildForumsSearchPath(searchId, options = {}) {
  return buildSearchLikePath(ROUTE_PATHS.forumsSearch, searchId, options);
}

/**
 * Builds the route path for explore section with optional tab selection.
 * @param {string} [tabId] - Explore tab identifier
 * @returns {string} Route path to explore
 */
export function buildExploreTabPath(tabId) {
  return tabId ? ROUTE_PATHS.exploreTab(tabId) : ROUTE_PATHS.explore;
}

/**
 * Builds the route path to a specific trending item detail.
 * @param {string} trendId - Trend/topic identifier
 * @returns {string} Route path to trend detail or explore if trend ID is invalid
 */
export function buildTrendPath(trendId) {
  return trendId ? ROUTE_PATHS.trend(trendId) : ROUTE_PATHS.explore;
}

/**
 * Builds the route path for forums with optional tab and filters.
 * Handles special 'suggested' tab which requires topic filtering.
 * @param {string} [tabId] - Forums tab identifier (e.g., 'all', 'subscribed', 'suggested')
 * @param {Object} [options] - Additional options
 * @param {string} [options.topicId] - Topic filter for suggested forums
 * @returns {string} Route path to forums
 */
export function buildForumsTabPath(tabId, options = {}) {
  const normalizedTab = tabId ? normalizeForumsTab(tabId) : null;
  const basePath = normalizedTab ? ROUTE_PATHS.forumsTab(normalizedTab) : ROUTE_PATHS.forums;
  if (normalizedTab !== "suggested") {
    return basePath;
  }
  return buildSearchLikePath(basePath, "", {
    queryParams: { topic: options?.topicId ?? null },
  });
}

/**
 * Builds the route path to a specific forum with optional tab selection.
 * @param {string} forumId - Forum identifier
 * @param {string} [tabId] - Forum tab identifier (e.g., 'topics', 'members')
 * @returns {string} Route path to forum or forums list if forum ID is invalid
 */
export function buildForumPath(forumId, tabId = null) {
  if (!forumId) return ROUTE_PATHS.forums;
  return tabId ? ROUTE_PATHS.forumDetailTab(forumId, tabId) : ROUTE_PATHS.forumDetail(forumId);
}

/**
 * Builds the route path to a specific list detail page.
 * @param {string} listId - List identifier
 * @returns {string} Route path to list detail or lists index if list ID is invalid
 */
export function buildListPath(listId) {
  return listId ? ROUTE_PATHS.listDetail(listId) : ROUTE_PATHS.lists;
}

/**
 * Builds the route path to settings with optional section selection.
 * @param {string} [sectionId] - Settings section identifier (e.g., 'account', 'privacy')
 * @returns {string} Route path to settings
 */
export function buildSettingsPath(sectionId) {
  return sectionId ? ROUTE_PATHS.settingsSection(sectionId) : ROUTE_PATHS.settings;
}
