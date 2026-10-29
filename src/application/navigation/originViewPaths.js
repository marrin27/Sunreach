/**
 * Post route state helpers.
 *
 * Post detail navigation stores origin data as stable view keys plus snapshots.
 * This module is the translation layer between those keys and real application
 * paths, so close/back flows do not need to know which interface opened detail.
 */
import { resolveNavigationId } from "@/application/navigation/sections";
import {
  buildExploreTabPath,
  buildForumsTabPath,
  buildHistoryTabPath,
  buildListPath,
  buildNotificationsTabPath,
  buildProfileTabPath,
  buildSearchResultsPath,
  buildTrendPath,
} from "@/application/routing/viewPaths";
import { FOLLOWING_PATH, HOME_PATH } from "@/application/routing/paths";
import { normalizeUserHandle } from "@/features/user/repositories/normalizers";

/**
 * Default profile handle used when no active user handle is known (e.g. legacy shell calls).
 */
export const DEFAULT_PROFILE_HANDLE = "@tu_redaccion";

/**
 * Returns a plain object or an empty object for invalid input.
 *
 * @param {*} value - Candidate value.
 * @returns {Object} Plain object value or empty fallback.
 */
export function asObject(value) {
  return value && typeof value === "object" && !Array.isArray(value) ? value : {};
}

/**
 * Sanitizes a route segment by trimming wrapping slashes.
 *
 * @param {*} value - Segment candidate.
 * @returns {string} Sanitized segment or empty string.
 */
export function sanitizeRouteSegment(value) {
  if (value === null || value === undefined) return "";
  return String(value).trim().replace(/^\/+|\/+$/g, "");
}

/**
 * Normalizes a route path and guarantees an absolute path.
 *
 * @param {*} value - Path candidate.
 * @param {string} [fallback=HOME_PATH] - Fallback for invalid values.
 * @returns {string} Absolute route path.
 */
export function normalizeRoutePath(value, fallback = HOME_PATH) {
  if (typeof value !== "string") return fallback;
  const trimmed = value.trim();
  if (!trimmed) return fallback;
  return trimmed.startsWith("/") ? trimmed : `/${trimmed}`;
}

/**
 * Normalizes legacy and current origin view keys.
 *
 * @param {*} value - Origin view key candidate.
 * @returns {string} Normalized view key or empty string.
 */
export function normalizeOriginViewKey(value) {
  if (typeof value !== "string") return "";
  const normalized = value.trim();
  return normalized;
}

/**
 * Normalizes a profile handle for origin view keys.
 *
 * Delegates to the canonical implementation in
 * @/features/user/repositories/normalizers which lowercases and truncates.
 *
 * @param {*} value - Handle candidate.
 * @returns {string|null} Handle including `@`, or null when invalid.
 */
export { normalizeUserHandle };

/**
 * Resolves the view-state owner key for the current app section.
 *
 * Maps UI section labels to stable keys used for view-state scoping. This ensures
 * consistent state management across navigation. Special handling for trends and
 * profiles to include identifiers in the key.
 *
 * @param {string} activeSection - Current navigation section label.
 * @param {string} activeUserHandle - Active profile handle, when on Profile.
 * @param {string} activeTrendId - Active trend id, when on Trend detail.
 * @returns {string} Stable origin view key.
 */
export function resolveOriginViewKey(activeSection, activeUserHandle, activeTrendId) {
  switch (resolveNavigationId(activeSection)) {
    case "home":
      return "home";
    case "forums":
      return "forums";
    case "lists":
      return "lists";
    case "history":
      return "history";
    case "notifications":
      return "notifications";
    case "following":
      return "following";
    case "explore":
      // Trend detail has its own memory owner; plain Explore state should not be
      // overwritten when a trend opens an embedded post detail.
      return activeTrendId ? `trend-${sanitizeRouteSegment(activeTrendId)}` : "explore";
    case "profile": {
      const handle = normalizeUserHandle(activeUserHandle);
      // Profile routes are handle-owned. The default handle keeps legacy shell
      // calls renderable until the active profile is known.
      return handle ? `profile:${handle}` : `profile:${DEFAULT_PROFILE_HANDLE}`;
    }
    default:
      return "home";
  }
}

/**
 * Reconstructs a route path from a stored origin view key and snapshot.
 *
 * This function reverses the origin view key resolution, building actual URLs
 * from stored state. Used for navigation restoration after detail views.
 * Falls back gracefully for unknown keys.
 *
 * @param {string} originViewKey - View-state owner key.
 * @param {Object} [originSnapshot={}] - Stored view-state snapshot.
 * @returns {string|null} Route path for the origin view, or null when unknown.
 */
export function buildPathFromOrigin(originViewKey, originSnapshot = {}) {
  const snapshot = asObject(originSnapshot);
  if (!originViewKey) return null;

  if (originViewKey === "home") return HOME_PATH;
  if (originViewKey === "forums") {
    // Forums overview can restore both the main tab and topic filter from one
    // snapshot; detail forums use a different origin key upstream.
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
  if (originViewKey.startsWith("trend-")) {
    // Extract trend ID from prefixed key
    const trendId = sanitizeRouteSegment(originViewKey.replace("trend-", ""));
    return buildTrendPath(trendId);
  }
  if (originViewKey.startsWith("profile:")) {
    const handle = normalizeUserHandle(originViewKey.replace("profile:", ""));
    if (!handle) return HOME_PATH;
    return buildProfileTabPath(handle, snapshot.activeTab ?? "news");
  }

  return null;
}
