import {
  buildExploreTabPath,
  buildForosTabPath,
  buildHistorialTabPath,
  buildListPath,
  buildNotificacionesTabPath,
  buildProfileTabPath,
} from "../routing/helpers/viewRouteHelpers";

function asObject(value) {
  return value && typeof value === "object" && !Array.isArray(value) ? value : {};
}

export function sanitizeRouteSegment(value) {
  if (value === null || value === undefined) return "";
  return String(value).trim().replace(/^\/+|\/+$/g, "");
}

export function normalizeRoutePath(value, fallback = "/home") {
  if (typeof value !== "string") return fallback;
  const trimmed = value.trim();
  if (!trimmed) return fallback;
  return trimmed.startsWith("/") ? trimmed : `/${trimmed}`;
}

export function normalizeOriginViewKey(value) {
  if (typeof value !== "string") return "";
  return value.trim();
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
      return "foros";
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

  if (originViewKey === "home") return "/home";
  if (originViewKey === "foros") {
    return buildForosTabPath(snapshot.activeTab, { topicId: snapshot.topicId ?? null });
  }
  if (originViewKey === "lists") {
    return buildListPath(snapshot.activeListId ?? null);
  }
  if (originViewKey === "history") {
    return buildHistorialTabPath(snapshot.activeTab ?? "news");
  }
  if (originViewKey === "notifications") {
    return buildNotificacionesTabPath(snapshot.activeTab ?? "all");
  }
  if (originViewKey === "following") return "/following";
  if (originViewKey === "explore") {
    return buildExploreTabPath(snapshot.activeTab ?? null);
  }
  if (originViewKey === "explore-search") return "/explore/search";
  if (originViewKey.startsWith("trend-")) {
    const trendId = sanitizeRouteSegment(originViewKey.replace("trend-", ""));
    return trendId ? `/explore/trend/${trendId}` : "/explore";
  }
  if (originViewKey.startsWith("profile:")) {
    const handle = normalizeProfileHandle(originViewKey.replace("profile:", ""));
    if (!handle) return "/home";
    return buildProfileTabPath(handle, snapshot.activeTab ?? "news");
  }

  return null;
}
