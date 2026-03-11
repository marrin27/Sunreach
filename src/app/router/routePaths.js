export const ROUTE_PATHS = {
  login: "/login",
  home: "/home",
  explore: "/explore",
  trend: (trendId = ":trendId") => `/explore/trend/${trendId}`,
  following: "/following",
  notifications: "/notifications",
  notificationsTab: (tab = ":tab") => `/notifications/${tab}`,
  history: "/history",
  historyTab: (tab = ":tab") => `/history/${tab}`,
  lists: "/lists",
  listDetail: (ownerHandle = ":ownerHandle", listId = ":listId") => `/lists/${ownerHandle}/${listId}`,
  forums: "/forums",
  forumsTab: (tab = ":tab") => `/forums/${tab}`,
  forumDetail: (tab = ":tab", forumId = ":forumId") => `/forums/${tab}/${forumId}`,
  profile: (handle = ":handle") => `/@${handle}`,
  profileTab: (handle = ":handle", tab = ":tab") => `/@${handle}/${tab}`,
  postDetail: (postId = ":postId") => `/post/${postId}`,
  opinionDetail: (opinionId = ":opinionId") => `/opinion/${opinionId}`,
  newsDetail: (newsId = ":newsId") => `/news/${newsId}`,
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
