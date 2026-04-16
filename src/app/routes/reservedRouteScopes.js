import { buildRouteTextToken } from "../../shared/navigation/routeText";
import { normalizeHomeFeedTab } from "../../shared/navigation/homeFeedTabs";
import { normalizeForumsTab } from "../../shared/navigation/forumsTabs";
import { ROUTE_PATHS } from "./routePaths";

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
  ["legacy", () => "/legacy"],
]);

const RESERVED_SCOPE_TAB_PATH_BUILDERS = new Map([
  ["home", (tab) => ROUTE_PATHS.homeTab(normalizeHomeFeedTab(tab))],
  ["explore", (tab) => ROUTE_PATHS.exploreTab(buildRouteTextToken(tab, { lowercase: true }))],
  ["forums", (tab) => ROUTE_PATHS.forumsTab(normalizeForumsTab(tab))],
  ["history", (tab) => ROUTE_PATHS.historyTab(buildRouteTextToken(tab, { lowercase: true }))],
  ["notifications", (tab) => ROUTE_PATHS.notificationsTab(buildRouteTextToken(tab, { lowercase: true }))],
]);

export function normalizeReservedScopeSegment(value) {
  const normalized = buildRouteTextToken(value, {
    lowercase: false,
    normalizeDiacritics: false,
    preserveSlash: false,
  });
  return normalized ? normalized.toLowerCase() : null;
}

export function resolveReservedScopePath(scopeParam) {
  const normalizedScope = normalizeReservedScopeSegment(scopeParam);
  if (!normalizedScope) return null;
  const resolver = RESERVED_SCOPE_PATH_BUILDERS.get(normalizedScope);
  return typeof resolver === "function" ? resolver() : null;
}

export function resolveReservedScopeTabPath(scopeParam, tabParam) {
  const normalizedScope = normalizeReservedScopeSegment(scopeParam);
  if (!normalizedScope) return null;
  const resolver = RESERVED_SCOPE_TAB_PATH_BUILDERS.get(normalizedScope);
  if (typeof resolver !== "function") return null;
  return resolver(tabParam);
}
