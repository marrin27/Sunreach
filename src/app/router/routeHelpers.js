import { ROUTE_DESTINATION_TO_PATH, ROUTE_LABEL_TO_PATH, ROUTE_PATHS } from "./routePaths";

export function getPathForSection(sectionLabel) {
  return ROUTE_LABEL_TO_PATH[sectionLabel] ?? ROUTE_DESTINATION_TO_PATH[sectionLabel] ?? ROUTE_PATHS.home;
}

export function buildProfilePath(handle) {
  if (!handle) return ROUTE_PATHS.home;
  const clean = String(handle).replace(/^@+/, "");
  return ROUTE_PATHS.profile(`@${clean}`);
}

export function buildPostPath(postId) {
  return ROUTE_PATHS.postDetail(postId);
}

export function buildOpinionPath(opinionId) {
  return ROUTE_PATHS.opinionDetail(opinionId);
}

export function buildNewsPath(newsId) {
  return ROUTE_PATHS.newsDetail(newsId);
}

export function buildFeedMediaViewerPath(basePath, mediaId) {
  const path = basePath || ROUTE_PATHS.home;
  if (!mediaId) return path;
  return `${path}?media=${encodeURIComponent(mediaId)}`;
}

export function parseDetailRoute(pathname = "") {
  const [path, query = ""] = String(pathname).split("?");
  const mediaId = new URLSearchParams(query).get("media");
  const match = path.match(/^\/(post|opinion|news)\/([^/?#]+)/);
  if (!match) return null;
  const type = match[1];
  const id = match[2];
  const params =
    type === "post"
      ? { postId: id, mediaId }
      : type === "opinion"
        ? { opinionId: id, mediaId }
        : { newsId: id, mediaId };
  return { type, params };
}

export function buildNotificacionesTabPath(tabId) {
  return tabId ? ROUTE_PATHS.notificationsTab(tabId) : ROUTE_PATHS.notifications;
}

export function buildHistorialTabPath(tabId) {
  return tabId ? ROUTE_PATHS.historyTab(tabId) : ROUTE_PATHS.history;
}

export function buildForosTabPath(tabId) {
  return tabId ? ROUTE_PATHS.forumsTab(tabId) : ROUTE_PATHS.forums;
}

export function buildForumPath(forumId, tabId = "inicio") {
  if (!forumId) return ROUTE_PATHS.forums;
  return ROUTE_PATHS.forumDetail(tabId, forumId);
}

export function buildListPath(listId, ownerHandle) {
  if (!listId) return ROUTE_PATHS.lists;

  const normalizedOwner = String(ownerHandle ?? "").replace(/^@+/, "").trim();
  if (!normalizedOwner) {
    return ROUTE_PATHS.listDetail("user", listId);
  }

  return ROUTE_PATHS.listDetail(normalizedOwner, listId);
}

export function buildFeedEntityPath(type, id) {
  if (!type || !id) return null;
  if (type === "post") return buildPostPath(id);
  if (type === "opinion") return buildOpinionPath(id);
  if (type === "news") return buildNewsPath(id);
  return null;
}
