import { ROUTE_PATHS } from "./routePaths";

const buildPathMatcher = (pathPrefix) => (pathname) => pathname.startsWith(pathPrefix);

export const NAVIGATION_REGISTRY = [
  {
    id: "home",
    label: "Inicio",
    icon: "fa-solid fa-house",
    sidebar: true,
    path: ROUTE_PATHS.home,
    matchers: [buildPathMatcher("/home")],
  },
  {
    id: "explore",
    label: "Explorar",
    icon: "fa-solid fa-magnifying-glass",
    sidebar: true,
    path: ROUTE_PATHS.explore,
    matchers: [buildPathMatcher("/explore")],
  },
  {
    id: "foros",
    label: "Foros",
    icon: "fa-solid fa-comments",
    sidebar: true,
    path: ROUTE_PATHS.forums,
    matchers: [buildPathMatcher("/forums")],
  },
  {
    id: "following",
    label: "Siguiendo",
    icon: "fa-solid fa-user-check",
    sidebar: true,
    path: ROUTE_PATHS.following,
    matchers: [buildPathMatcher("/following")],
  },
  {
    id: "history",
    label: "Historial",
    icon: "fa-solid fa-clock-rotate-left",
    sidebar: true,
    path: ROUTE_PATHS.history,
    matchers: [buildPathMatcher("/history")],
  },
  {
    id: "notifications",
    label: "Notificaciones",
    icon: "fa-regular fa-bell",
    sidebar: true,
    path: ROUTE_PATHS.notifications,
    matchers: [buildPathMatcher("/notifications")],
  },
  {
    id: "lists",
    label: "Listas",
    icon: "fa-solid fa-rectangle-list",
    sidebar: true,
    path: ROUTE_PATHS.lists,
    matchers: [buildPathMatcher("/lists")],
  },
  {
    id: "settings",
    label: "Configuración",
    icon: "fa-solid fa-gear",
    sidebar: true,
    path: ROUTE_PATHS.settings,
    matchers: [buildPathMatcher("/settings")],
  },
  {
    id: "profile",
    label: "Perfil",
    icon: "fa-solid fa-user",
    sidebar: true,
    path: null,
    matchers: [buildPathMatcher("/@")],
  },
];

const NAVIGATION_BY_ID = Object.fromEntries(NAVIGATION_REGISTRY.map((entry) => [entry.id, entry]));

const NAVIGATION_KEY_TO_ID = Object.fromEntries(
  NAVIGATION_REGISTRY.flatMap((entry) => [
    [String(entry.id).toLowerCase(), entry.id],
    [String(entry.label).toLowerCase(), entry.id],
  ])
);

function normalizePath(path = "") {
  return String(path).split("?")[0];
}

export function resolveNavigationId(value) {
  if (!value) return null;
  const key = String(value).trim().toLowerCase();
  return NAVIGATION_KEY_TO_ID[key] ?? null;
}

export function getNavigationPath(value) {
  const navigationId = resolveNavigationId(value);
  if (!navigationId) return ROUTE_PATHS.home;
  return NAVIGATION_BY_ID[navigationId]?.path ?? ROUTE_PATHS.home;
}

export function resolveNavigationSectionLabelFromPath(path = "") {
  const pathname = normalizePath(path);
  const entry = NAVIGATION_REGISTRY.find((navigationEntry) =>
    navigationEntry.matchers?.some((matcher) => matcher(pathname))
  );
  return entry?.label ?? "";
}

export const NAV_ITEMS = NAVIGATION_REGISTRY.filter((entry) => entry.sidebar).map((entry) => ({
  destinationId: entry.id,
  icon: entry.icon,
  label: entry.label,
}));
