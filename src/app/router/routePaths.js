/**
 * @file Utilidad de enrutado y contratos de rutas: routePaths.
 */
export const ROUTE_PATHS = {
  login: "/login",
  home: "/home",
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
  forums: "/forums",
  forumsSearch: "/forums/search",
  forumsTab: (tab = ":tab") => `/forums/tabs/${tab}`,
  forumDetail: (forumId = ":forumId") => `/forums/${forumId}`,
  forumDetailTab: (forumId = ":forumId", forumTab = ":forumTab") => `/forums/${forumId}/tabs/${forumTab}`,
  profile: (handle = ":handle") => `/${handle}`,
  profileTab: (handle = ":handle", tab = ":tab") => `/${handle}/tabs/${tab}`,
  postDetail: (postId = ":postId") => `/post/${postId}`,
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
  newsDetail: (newsId = ":newsId") => `/news/${newsId}`,
  newsMedia: (newsId = ":newsId", mediaType = ":mediaType", mediaId = ":mediaId") =>
    `/news/${newsId}/${mediaType}/${mediaId}`,
};

export const ROUTE_LABEL_TO_PATH = {
  Inicio: ROUTE_PATHS.home,
  Explorar: ROUTE_PATHS.explore,
  Siguiendo: ROUTE_PATHS.following,
  Notificaciones: ROUTE_PATHS.notifications,
  Historial: ROUTE_PATHS.history,
  Listas: ROUTE_PATHS.lists,
  Foros: ROUTE_PATHS.forums,
};

export const ROUTE_DESTINATION_TO_PATH = {
  home: ROUTE_PATHS.home,
  explore: ROUTE_PATHS.explore,
  foros: ROUTE_PATHS.forums,
  following: ROUTE_PATHS.following,
  history: ROUTE_PATHS.history,
  notifications: ROUTE_PATHS.notifications,
  lists: ROUTE_PATHS.lists,
  profile: null,
};
