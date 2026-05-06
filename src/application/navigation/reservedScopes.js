import { buildRouteTextToken } from "@/application/navigation/textTokens";
import { normalizeHomeFeedTab } from "@/application/navigation/tabs/homeFeedTabs";
import { normalizeForumsTab } from "@/application/navigation/tabs/forumsTabs";
import { ROUTE_PATHS } from "./paths";

/**
 * Reserved top-level scope routes that must not be treated as profile/forum scopes.
 * @type {Map<string, Function>}
 */
const RESERVED_SCOPE_PATH_BUILDERS = new Map([
  ["home", () => ROUTE_PATHS.home],
  ["explore", () => ROUTE_PATHS.explore],
  ["forums", () => ROUTE_PATHS.forums],
  ["following", () => ROUTE_PATHS.following],
  ["history", () => ROUTE_PATHS.history],
  ["notifications", () => ROUTE_PATHS.notifications],
  ["lists", () => ROUTE_PATHS.lists],
  ["settings", () => ROUTE_PATHS.settings],
  ["login", () => ROUTE_PATHS.login],
]);

/**
 * Reserved tab route builders for top-level sections.
 * @type {Map<string, Function>}
 */
const RESERVED_SCOPE_TAB_PATH_BUILDERS = new Map([
  ["home", (tab) => ROUTE_PATHS.homeTab(normalizeHomeFeedTab(tab))],
  ["explore", (tab) => ROUTE_PATHS.exploreTab(buildRouteTextToken(tab, { lowercase: true }))],
  ["forums", (tab) => ROUTE_PATHS.forumsTab(normalizeForumsTab(tab))],
  ["history", (tab) => ROUTE_PATHS.historyTab(buildRouteTextToken(tab, { lowercase: true }))],
  ["notifications", (tab) => ROUTE_PATHS.notificationsTab(buildRouteTextToken(tab, { lowercase: true }))],
]);

/**
 * Normalizes a reserved scope segment.
 *
 * @param {*} value - Scope route segment.
 * @returns {string|null} Normalized reserved scope segment or null.
 */
export function normalizeReservedScopeSegment(value) {
  const normalized = buildRouteTextToken(value, {
    lowercase: false,
    normalizeDiacritics: false,
    preserveSlash: false,
  });
  return normalized ? normalized.toLowerCase() : null;
}

/**
 * Resolves a reserved top-level scope path.
 *
 * @param {string} scopeParam - Scope route segment.
 * @returns {string|null} Reserved route path or null.
 */
export function resolveReservedScopePath(scopeParam) {
  const normalizedScope = normalizeReservedScopeSegment(scopeParam);
  if (!normalizedScope) return null;
  const resolver = RESERVED_SCOPE_PATH_BUILDERS.get(normalizedScope);
  return typeof resolver === "function" ? resolver() : null;
}

/**
 * Resolves a reserved tab path from scope and tab route params.
 *
 * @param {string} scopeParam - Scope route segment.
 * @param {string} tabParam - Tab route segment.
 * @returns {string|null} Reserved tab route path or null.
 */
export function resolveReservedScopeTabPath(scopeParam, tabParam) {
  const normalizedScope = normalizeReservedScopeSegment(scopeParam);
  if (!normalizedScope) return null;
  const resolver = RESERVED_SCOPE_TAB_PATH_BUILDERS.get(normalizedScope);
  if (typeof resolver !== "function") return null;
  return resolver(tabParam);
}
