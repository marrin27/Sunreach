import {
  buildExploreTabPath,
  buildForumsTabPath,
  buildHistoryTabPath,
  buildListPath,
  buildNotificationsTabPath,
  buildProfileTabPath,
  buildSearchResultsPath,
  buildTrendPath,
} from "@/application/routing/viewRouteHelpers";
import { FOLLOWING_PATH, HOME_PATH } from "@/application/routing/routePaths";

function asObject(value) {
  return value && typeof value === "object" && !Array.isArray(value) ? value : {};
}

export function sanitizeRouteSegment(value) {
  if (value === null || value === undefined) return "";
  return String(value).trim().replace(/^\/+|\/+$/g, "");
}

export function normalizeRoutePath(value, fallback = HOME_PATH) {
  if (typeof value !== "string") return fallback;
  const trimmed = value.trim();
  if (!trimmed) return fallback;
  return trimmed.startsWith("/") ? trimmed : `/${trimmed}`;
}

export function normalizeOriginViewKey(value) {
  if (typeof value !== "string") return "";
  const normalized = value.trim();
  return normalized === "foros" ? "forums" : normalized;
}

export function normalizeProfileHandle(value) {
  const normalized = sanitizeRouteSegment(value);
  if (!normalized) return "";
  return normalized.startsWith("@") ? normalized : `@${normalized}`;
}

export function resolveOriginViewKey(activeSection, activeProfileHandle, activeTrendId) {
  switch (activeSection) {
    case "Inicio":
      return "home";
    case "Foros":
      return "forums";
    case "Listas":
      return "lists";
    case "Historial":
      return "history";
    case "Notificaciones":
      return "notifications";
    case "Siguiendo":
      return "following";
    case "Explorar":
      return activeTrendId ? `trend-${sanitizeRouteSegment(activeTrendId)}` : "explore";
    case "Perfil": {
      const handle = normalizeProfileHandle(activeProfileHandle);
      return handle ? `profile:${handle}` : "profile:@tu_redaccion";
    }
    default:
      return "home";
  }
}

export function buildPathFromOrigin(originViewKey, originSnapshot = {}) {
  const snapshot = asObject(originSnapshot);
  if (!originViewKey) return null;

  if (originViewKey === "home") return HOME_PATH;
  if (originViewKey === "forums") {
    return buildForumsTabPath(snapshot.activeTab, { topicId: snapshot.topicId ?? null });
  }
  if (originViewKey === "lists") {
    return buildListPath(snapshot.activeListId ?? null);
  }
  if (originViewKey === "history") {
    return buildHistoryTabPath(snapshot.activeTab ?? "news");
  }
  if (originViewKey === "notifications") {
    return buildNotificationsTabPath(snapshot.activeTab ?? "all");
  }
  if (originViewKey === "following") return FOLLOWING_PATH;
  if (originViewKey === "explore") {
    return buildExploreTabPath(snapshot.activeTab ?? null);
  }
  if (originViewKey === "explore-search") return buildSearchResultsPath();
  if (originViewKey.startsWith("trend-")) {
    const trendId = sanitizeRouteSegment(originViewKey.replace("trend-", ""));
    return buildTrendPath(trendId);
  }
  if (originViewKey.startsWith("profile:")) {
    const handle = normalizeProfileHandle(originViewKey.replace("profile:", ""));
    if (!handle) return HOME_PATH;
    return buildProfileTabPath(handle, snapshot.activeTab ?? "news");
  }

  return null;
}
