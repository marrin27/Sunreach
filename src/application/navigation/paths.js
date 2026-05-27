/**
 * Central contract for navigable application paths.
 *
 * Route builders outside this file should compose these path factories instead
 * of duplicating string templates. Dynamic segment defaults use Next-style
 * placeholder names so the same contract is readable in tests and docs.
 */
export const ROUTE_PATHS = {
  login: "/login",
  home: "/home",
  homeTab: (tab = ":tab") => `/home/tabs/${tab}`,
  explore: "/explore",
  exploreTab: (tab = ":tab") => `/explore/tabs/${tab}`,
  trend: (trendId = ":trendId") => `/explore/trend/${trendId}`,
  search: "/explore/search",
  following: "/following",
  notifications: "/notifications",
  notificationsTab: (tab = ":tab") => `/notifications/tabs/${tab}`,
  history: "/history",
  historyTab: (tab = ":tab") => `/history/tabs/${tab}`,
  lists: "/lists",
  listDetail: (listId = ":listId") => `/lists/${listId}`,
  settings: "/settings",
  settingsSection: (section = ":section") => `/settings/${section}`,
  forums: "/forums",
  forumsSearch: "/forums/search",
  forumsTab: (tab = ":tab") => `/forums/tabs/${tab}`,
  forumDetail: (forumId = ":forumId") => `/forums/${forumId}`,
  forumDetailTab: (forumId = ":forumId", forumTab = ":forumTab") => `/forums/${forumId}/tabs/${forumTab}`,
  profile: (handle = ":handle") => `/${handle}`,
  profileTab: (handle = ":handle", tab = ":tab") => `/${handle}/tabs/${tab}`,
  feedDetail: (
    scope = ":scope",
    ownerSlug = ":ownerSlug",
    feedType = ":feedType",
    publicId = ":publicId"
  ) => `/${scope}/${ownerSlug}/${feedType}/${publicId}`,
  feedMedia: (
    scope = ":scope",
    ownerSlug = ":ownerSlug",
    feedType = ":feedType",
    publicId = ":publicId",
    mediaType = ":mediaType",
    mediaId = ":mediaId"
  ) => `/${scope}/${ownerSlug}/${feedType}/${publicId}/${mediaType}/${mediaId}`,
  newsDetail: (newsId = ":newsId") => `/news/${newsId}`,
  scopedNewsDetail: (scope = ":scope", newsId = ":newsId") =>
    `/${scope}/news/${newsId}`,
  scopedNewsMedia: (
    scope = ":scope",
    newsId = ":newsId",
    mediaType = ":mediaType",
    mediaId = ":mediaId"
  ) => `/${scope}/news/${newsId}/${mediaType}/${mediaId}`,
  scopedOpinionDetail: (scope = ":scope", opinionId = ":opinionId") =>
    `/${scope}/opinion/${opinionId}`,
  scopedOpinionMedia: (
    scope = ":scope",
    opinionId = ":opinionId",
    mediaType = ":mediaType",
    mediaId = ":mediaId"
  ) => `/${scope}/opinion/${opinionId}/${mediaType}/${mediaId}`,
  opinionDetail: (opinionId = ":opinionId") => `/opinion/${opinionId}`,
  opinionMedia: (opinionId = ":opinionId", mediaType = ":mediaType", mediaId = ":mediaId") =>
    `/opinion/${opinionId}/${mediaType}/${mediaId}`,
  newsMedia: (newsId = ":newsId", mediaType = ":mediaType", mediaId = ":mediaId") =>
    `/news/${newsId}/${mediaType}/${mediaId}`,
};

/**
 * Top-level route constants used by navigation and view-state helpers.
 */
export const LOGIN_PATH = ROUTE_PATHS.login;
export const HOME_PATH = ROUTE_PATHS.home;
export const EXPLORE_PATH = ROUTE_PATHS.explore;
export const FORUMS_PATH = ROUTE_PATHS.forums;
export const FOLLOWING_PATH = ROUTE_PATHS.following;
export const HISTORY_PATH = ROUTE_PATHS.history;
export const NOTIFICATIONS_PATH = ROUTE_PATHS.notifications;
export const LISTS_PATH = ROUTE_PATHS.lists;
export const SETTINGS_PATH = ROUTE_PATHS.settings;
