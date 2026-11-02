import { ROUTE_PATHS } from "@/application/routing/paths";
import { translateStatic } from "@/i18n/translation";

/**
 * Builds a pathname matcher for a route prefix.
 *
 * @param {string} pathPrefix - Route prefix to match.
 * @returns {Function} Predicate for pathnames.
 */
const buildPathMatcher = (pathPrefix) => (pathname) =>
  pathname.startsWith(pathPrefix);

function isForumPagePath(pathname) {
  const normalizedPath = normalizePath(pathname).replace(/\/+$/, "");
  return /^\/f\/[^/]+(?:\/tabs\/[^/]+)?$/i.test(normalizedPath);
}

/**
 * Central navigation registry used by sidebar and section resolution.
 * @type {Array<Object>}
 */
export const NAVIGATION_REGISTRY = [
  {
    id: "home",
    label: translateStatic("nav.items.home", {}, "Home"),
    icon: "fa-solid fa-house",
    sidebar: true,
    path: ROUTE_PATHS.home,
    matchers: [buildPathMatcher(ROUTE_PATHS.home)],
  },
  {
    id: "explore",
    label: translateStatic("nav.items.explore", {}, "Explore"),
    icon: "fa-solid fa-magnifying-glass",
    sidebar: true,
    path: ROUTE_PATHS.explore,
    matchers: [buildPathMatcher(ROUTE_PATHS.explore)],
  },
  {
    id: "forums",
    label: translateStatic("nav.items.forums", {}, "Forums"),
    icon: "fa-solid fa-comments",
    sidebar: true,
    path: ROUTE_PATHS.forums,
    matchers: [buildPathMatcher(ROUTE_PATHS.forums), isForumPagePath],
  },
  {
    id: "following",
    label: translateStatic("nav.items.following", {}, "Following"),
    icon: "fa-solid fa-user-check",
    sidebar: true,
    path: ROUTE_PATHS.following,
    matchers: [buildPathMatcher(ROUTE_PATHS.following)],
  },
  {
    id: "history",
    label: translateStatic("nav.items.history", {}, "History"),
    icon: "fa-solid fa-clock-rotate-left",
    sidebar: true,
    path: ROUTE_PATHS.history,
    matchers: [buildPathMatcher(ROUTE_PATHS.history)],
  },
  {
    id: "notifications",
    label: translateStatic("nav.items.notifications", {}, "Notifications"),
    icon: "fa-regular fa-bell",
    sidebar: true,
    path: ROUTE_PATHS.notifications,
    matchers: [buildPathMatcher(ROUTE_PATHS.notifications)],
  },
  {
    id: "lists",
    label: translateStatic("nav.items.lists", {}, "Lists"),
    icon: "fa-solid fa-rectangle-list",
    sidebar: true,
    path: ROUTE_PATHS.lists,
    matchers: [buildPathMatcher(ROUTE_PATHS.lists)],
  },
  {
    id: "settings",
    label: translateStatic("nav.items.settings", {}, "Settings"),
    icon: "fa-solid fa-gear",
    sidebar: true,
    path: ROUTE_PATHS.settings,
    matchers: [buildPathMatcher(ROUTE_PATHS.settings)],
  },
  {
    id: "profile",
    label: translateStatic("nav.items.profile", {}, "Profile"),
    icon: "fa-solid fa-user",
    sidebar: true,
    path: typeof ROUTE_PATHS.profile === "function" ? ROUTE_PATHS.profile() : ROUTE_PATHS.profile,
    matchers: [buildPathMatcher("/u/")],
  },
];

/**
 * Canonical navigation destination ids.
 *
 * Always pass these ids to navigation callbacks. Translated labels are
 * presentation-only: using them as identifiers breaks navigation in any
 * language other than the one the label was authored in.
 *
 * @type {Object<string, string>}
 */
export const NAV_DESTINATIONS = Object.freeze(
  Object.fromEntries(
    NAVIGATION_REGISTRY.map((entry) => [entry.id.toUpperCase(), entry.id])
  )
);

/**
 * Navigation entries keyed by id.
 * @type {Object<string, Object>}
 */
const NAVIGATION_BY_ID = Object.fromEntries(
  NAVIGATION_REGISTRY.map((entry) => [entry.id, entry])
);

/**
 * Lookup table for ids and translated labels.
 * @type {Object<string, string>}
 */
const NAVIGATION_KEY_TO_ID = Object.fromEntries(
  NAVIGATION_REGISTRY.flatMap((entry) => [
    [String(entry.id).toLowerCase(), entry.id],
    [String(entry.label).toLowerCase(), entry.id],
  ])
);

/**
 * Removes query state from a route path.
 *
 * @param {string} [path=""] - Path candidate.
 * @returns {string} Pathname without query string.
 */
function normalizePath(path = "") {
  return String(path).split("?")[0];
}

/**
 * Resolves a navigation id from an id or translated label.
 *
 * @param {string} value - Navigation id or label.
 * @returns {string|null} Navigation id or null.
 */
export function resolveNavigationId(value) {
  if (!value) return null;
  const key = String(value).trim().toLowerCase();
  return NAVIGATION_KEY_TO_ID[key] ?? null;
}

/**
 * Resolves the route path for a navigation id or label.
 *
 * @param {string} value - Navigation id or label.
 * @returns {string} Navigation route path.
 */
export function getNavigationPath(value) {
  const navigationId = resolveNavigationId(value);
  if (!navigationId) return ROUTE_PATHS.home;
  return NAVIGATION_BY_ID[navigationId]?.path ?? ROUTE_PATHS.home;
}

/**
 * Resolves the active section label for a route path.
 *
 * @param {string} [path=""] - Route path.
 * @returns {string} Translated section label or empty string.
 */
export function resolveNavigationSectionLabelFromPath(path = "") {
  const pathname = normalizePath(path);
  const entry = NAVIGATION_REGISTRY.find((navigationEntry) =>
    navigationEntry.matchers?.some((matcher) => matcher(pathname))
  );
  return entry?.label ?? "";
}

/**
 * Resolves the active section id for a route path.
 *
 * Returns a stable section id (not a translated label) so consumers can compare
 * identities reliably across locales.
 *
 * @param {string} [path=""] - Route path.
 * @returns {string} Section id or empty string.
 */
export function resolveNavigationSectionIdFromPath(path = "") {
  const pathname = normalizePath(path);
  const entry = NAVIGATION_REGISTRY.find((navigationEntry) =>
    navigationEntry.matchers?.some((matcher) => matcher(pathname))
  );
  return entry?.id ?? "";
}

/**
 * Sidebar navigation items derived from the central registry.
 * @type {Array<Object>}
 */
export const NAV_ITEMS = NAVIGATION_REGISTRY.filter((entry) => entry.sidebar).map(
  (entry) => ({
    destinationId: entry.id,
    icon: entry.icon,
    label: entry.label,
  })
);
