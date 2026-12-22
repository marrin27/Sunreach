/**
 * Shared routing contract: route path builders and constants.
 *
 * Centralizes route path knowledge so navigation, view-state, and post-detail
 * modules all compose from a single source of truth. Import from this module
 * instead of hardcoding route strings.
 */

export const ROUTE_PATHS = {
  login: "/login",
  signup: "/signup",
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
export const SIGNUP_PATH = ROUTE_PATHS.signup;
export const HOME_PATH = ROUTE_PATHS.home;
export const EXPLORE_PATH = ROUTE_PATHS.explore;
export const FORUMS_PATH = ROUTE_PATHS.forums;
export const FOLLOWING_PATH = ROUTE_PATHS.following;
export const HISTORY_PATH = ROUTE_PATHS.history;
export const NOTIFICATIONS_PATH = ROUTE_PATHS.notifications;
export const LISTS_PATH = ROUTE_PATHS.lists;
export const SETTINGS_PATH = ROUTE_PATHS.settings;

/**
 * Checks whether a pathname is a media detail route (/photo/ or /video/ segment).
 *
 * @param {string} [pathname=""] - Route pathname.
 * @returns {boolean} True when the path contains a media segment.
 */
export function isMediaPath(pathname = "") {
  return /\/photo\/|\/video\//.test(String(pathname));
}

/**
 * Checks whether a pathname is a legacy media query route (?media=).
 *
 * @param {string} [search=""] - Route search string.
 * @returns {boolean} True when the search contains a legacy media param.
 */
export function isLegacyMediaQuery(search = "") {
  return /[?&]media=/.test(String(search));
}

/**
 * Placeholder handle for the authenticated user's own profile when the handle
 * isn't yet resolved (e.g. before auth bootstrap completes).
 */
export const PROFILE_SELF_HANDLE = "me";
