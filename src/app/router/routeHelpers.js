import { ROUTE_DESTINATION_TO_PATH, ROUTE_LABEL_TO_PATH, ROUTE_PATHS } from "./routePaths";

export function getPathForSection(sectionLabel) {
  return ROUTE_LABEL_TO_PATH[sectionLabel] ?? ROUTE_DESTINATION_TO_PATH[sectionLabel] ?? ROUTE_PATHS.home;
}

export function buildProfilePath(handle, tab) {
  if (!handle) return ROUTE_PATHS.home;
  const clean = String(handle).replace(/^@+/, "");
  return ROUTE_PATHS.profile(`@${clean}`);
}

export function buildPostPath(postId) {
  return ROUTE_PATHS.newsDetail(postId);
}

export function buildOpinionPath(opinionId) {
  return ROUTE_PATHS.opinionDetail(opinionId);
}

export function buildNewsPath(newsId) {
  return ROUTE_PATHS.newsDetail(newsId);
}

function normalizeMediaType(value) {
  return String(value).toLowerCase() === "video" ? "video" : "photo";
}

function normalizeScopedSegment(value) {
  if (!value) return null;
  const raw = String(value).trim();
  try {
    return encodeURIComponent(decodeURIComponent(raw));
  } catch {
    return encodeURIComponent(raw);
  }
}

function buildScopedEntityPath(base = {}, entityType, entityId) {
  const handle = base?.handle ? normalizeScopedSegment(String(base.handle).replace(/^@+/, "")) : null;
  const forum = base?.forum ? normalizeScopedSegment(base.forum) : null;
  if (!handle || !forum || !entityId) return null;

  if (entityType === "news") {
    return ROUTE_PATHS.scopedNewsDetail(handle, forum, normalizeScopedSegment(entityId));
  }

  if (entityType === "opinion") {
    return ROUTE_PATHS.scopedOpinionDetail(handle, forum, normalizeScopedSegment(entityId));
  }

  return null;
}

function buildScopedMediaPath(base = {}, entityType, entityId, mediaId, mediaType = "photo") {
  const handle = base?.handle ? normalizeScopedSegment(String(base.handle).replace(/^@+/, "")) : null;
  const forum = base?.forum ? normalizeScopedSegment(base.forum) : null;
  if (!handle || !forum || !entityId || !mediaId) return null;

  const normalizedMediaType = normalizeMediaType(mediaType);

  if (entityType === "news") {
    return ROUTE_PATHS.scopedNewsMedia(handle, forum, normalizeScopedSegment(entityId), normalizedMediaType, normalizeScopedSegment(mediaId));
  }

  if (entityType === "opinion") {
    return ROUTE_PATHS.scopedOpinionMedia(handle, forum, normalizeScopedSegment(entityId), normalizedMediaType, normalizeScopedSegment(mediaId));
  }

  return null;
}

export function buildFeedMediaViewerPath(basePath, mediaId, mediaType = "photo") {
  const path = basePath || ROUTE_PATHS.home;
  if (!mediaId) return path;

  const scopedMatch = String(path).match(/^\/@?([^/]+)\/([^/]+)\/(news|opinion)\/([^/?#]+)/);
  if (scopedMatch) {
    const [, handle, forum, type, entityId] = scopedMatch;
    const scoped = buildScopedMediaPath({ handle, forum }, type, entityId, mediaId, mediaType);
    if (scoped) return scoped;
  }

  return `${path}?media=${encodeURIComponent(mediaId)}`;
}

export function parseDetailRoute(pathname = "") {
  const [path, query = ""] = String(pathname).split("?");
  const mediaId = new URLSearchParams(query).get("media");

  const scopedMediaMatch = path.match(
    /^\/@?([^/]+)\/([^/]+)\/(news|opinion)\/([^/?#]+)\/(video|photo)\/([^/?#]+)$/
  );
  if (scopedMediaMatch) {
    const [, handle, forum, type, id, mediaType, scopedMediaId] = scopedMediaMatch;
    const params = type === "opinion"
      ? { opinionId: id, mediaId: scopedMediaId, mediaType, handle, forum }
      : { newsId: id, mediaId: scopedMediaId, mediaType, handle, forum };
    return { type, params };
  }

  const scopedDetailMatch = path.match(/^\/@?([^/]+)\/([^/]+)\/(news|opinion)\/([^/?#]+)$/);
  if (scopedDetailMatch) {
    const [, handle, forum, type, id] = scopedDetailMatch;
    const params = type === "opinion"
      ? { opinionId: id, mediaId, handle, forum }
      : { newsId: id, mediaId, handle, forum };
    return { type, params };
  }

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

export function buildListPath(listId) {
  return listId ? ROUTE_PATHS.listDetail(listId) : ROUTE_PATHS.lists;
}

export function buildScopedFeedEntityPath(type, id, routeContext = null) {
  if (!type || !id) return null;

  if (type === "post") return buildPostPath(id);

  const scoped = buildScopedEntityPath(routeContext, type, id);
  if (scoped) return scoped;

  if (type === "opinion") return buildOpinionPath(id);
  if (type === "news") return buildNewsPath(id);
  return null;
}

export function buildFeedEntityPath(type, id, routeContext = null) {
  return buildScopedFeedEntityPath(type, id, routeContext);
}
