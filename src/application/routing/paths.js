/**
 * Central contract for navigable application paths.
 *
 * Route builders outside this file should compose these path factories instead
 * of duplicating string templates. Dynamic segment defaults use colon-prefixed
 * placeholder names (react-router-dom style) so the same contract is readable
 * in tests and docs.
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
  profile: (handle = ":handle") => `/u/${handle}`,
  profileTab: (handle = ":handle", tab = ":tab") => `/u/${handle}/tabs/${tab}`,
  forums: "/forums",
  forumsSearch: "/forums/search",
  forumsTab: (tab = ":tab") => `/forums/tabs/${tab}`,
  forumDetail: (forumId = ":forumId") => `/f/${forumId}`,
  forumDetailTab: (forumId = ":forumId", forumTab = ":forumTab") => `/f/${forumId}/tabs/${forumTab}`,
  postDetail: (
    scope = ":scope",
    ownerSlug = ":ownerSlug",
    postType = ":postType",
    publicId = ":publicId"
  ) => `/${scope}/${ownerSlug}/${postType}/${publicId}`,
  postMedia: (
    scope = ":scope",
    ownerSlug = ":ownerSlug",
    postType = ":postType",
    publicId = ":publicId",
    mediaType = ":mediaType",
    mediaId = ":mediaId"
  ) => `/${scope}/${ownerSlug}/${postType}/${publicId}/${mediaType}/${mediaId}`,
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
