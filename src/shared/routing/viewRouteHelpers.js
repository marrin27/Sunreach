/**
 * @file Utilidad de enrutado y contratos de rutas: viewRouteHelpers.
 *
 * Builders de rutas de vistas. Las rutas base viven en routePaths.
 * Las rutas de entidades de feed pertenecen a FeedRouteService.
 */
import { ROUTE_PATHS } from "./routePaths";
import { getNavigationPath } from "./navigationRegistry";
import { buildRouteQueryString } from "@/shared/navigation/routeText";
import { normalizeHomeFeedTab } from "@/shared/navigation/homeFeedTabs";
import { normalizeForumsTab } from "@/shared/navigation/forumsTabs";

export function getPathForSection(sectionLabel) {
  return getNavigationPath(sectionLabel);
}

export function buildProfilePath(handle) {
  if (!handle) return ROUTE_PATHS.home;
  const clean = String(handle).replace(/^@+/, "");
  return ROUTE_PATHS.profile(`@${clean}`);
}

export function buildHomeFeedPath(feedTabId) {
  const normalizedFeedTab = normalizeHomeFeedTab(feedTabId);
  return ROUTE_PATHS.homeTab(normalizedFeedTab);
}

export function buildProfileTabPath(handle, tabId) {
  if (!handle) return ROUTE_PATHS.home;
  const clean = String(handle).replace(/^@+/, "");
  return tabId ? ROUTE_PATHS.profileTab(`@${clean}`, tabId) : ROUTE_PATHS.profile(`@${clean}`);
}

export function buildNotificacionesTabPath(tabId) {
  return tabId ? ROUTE_PATHS.notificationsTab(tabId) : ROUTE_PATHS.notifications;
}

export function buildHistorialTabPath(tabId) {
  return tabId ? ROUTE_PATHS.historyTab(tabId) : ROUTE_PATHS.history;
}

export function buildHistorialNewsDetailPath(newsId, options = {}) {
  const basePath = buildHistorialTabPath(options.tabId ?? "news");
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

export function buildSearchResultsPath(searchId, options = {}) {
  return buildSearchLikePath(ROUTE_PATHS.search, searchId, options);
}

export function buildForumsSearchPath(searchId, options = {}) {
  return buildSearchLikePath(ROUTE_PATHS.forumsSearch, searchId, options);
}

export function buildExploreTabPath(tabId) {
  return tabId ? ROUTE_PATHS.exploreTab(tabId) : ROUTE_PATHS.explore;
}

export function buildTrendPath(trendId) {
  return trendId ? ROUTE_PATHS.trend(trendId) : ROUTE_PATHS.explore;
}

export function buildForosTabPath(tabId, options = {}) {
  const normalizedTab = tabId ? normalizeForumsTab(tabId) : null;
  const basePath = normalizedTab ? ROUTE_PATHS.forumsTab(normalizedTab) : ROUTE_PATHS.forums;
  if (normalizedTab !== "suggested") {
    return basePath;
  }
  return buildSearchLikePath(basePath, "", {
    queryParams: { topic: options?.topicId ?? null },
  });
}

export function buildForumPath(forumId, tabId = null) {
  if (!forumId) return ROUTE_PATHS.forums;
  return tabId ? ROUTE_PATHS.forumDetailTab(forumId, tabId) : ROUTE_PATHS.forumDetail(forumId);
}

export function buildListPath(listId) {
  return listId ? ROUTE_PATHS.listDetail(listId) : ROUTE_PATHS.lists;
}

export function buildSettingsPath(sectionId) {
  return sectionId ? ROUTE_PATHS.settingsSection(sectionId) : ROUTE_PATHS.settings;
}
