import { resolveNavigationSectionIdFromPath } from "@/application/navigation/sections";

function isPostDetailOrMediaPath(pathname) {
  const segments = String(pathname ?? "")
    .split("?")[0]
    .split("/")
    .filter(Boolean);

  return (
    (segments.length === 4 || segments.length === 6) &&
    ["u", "f"].includes(segments[0]) &&
    ["news", "opinion"].includes(segments[2])
  );
}
/**
 * Resolves the sidebar active section for a route.
 *
 * Profile routes can originate from several sections, so navigation state and
 * return-path context are consulted before falling back to path matching.
 *
 * Returns a stable section id (not a translated label) so consumers can compare
 * identities reliably across locales.
 *
 * @param {Object} config - Active section config.
 * @param {string} [config.pathname=""] - Current pathname.
 * @param {Object|null} [config.state=null] - Navigation state.
 * @param {Object|null} [config.navigationContext=null] - Query-derived navigation context.
 * @returns {string} Active section id.
 */
export default function resolveActiveSection({ pathname = "", state = null, navigationContext = null }) {
  if (isPostDetailOrMediaPath(pathname)) {
    const originPath =
      navigationContext?.nonMediaReturnTo ??
      navigationContext?.returnTo ??
      state?.detailOrigin?.originPath ??
      "";
    return (
      state?.sidebarSection ??
      resolveNavigationSectionIdFromPath(originPath) ??
      ""
    );
  }

  if (pathname.startsWith("/u/")) {
    if (state?.profileEntryPoint === "sidebar-menu") {
      return "profile";
    }

    return state?.sidebarSection
      ?? resolveNavigationSectionIdFromPath(navigationContext?.nonMediaReturnTo ?? navigationContext?.returnTo ?? "")
      ?? "";
  }

  return resolveNavigationSectionIdFromPath(pathname);
}
