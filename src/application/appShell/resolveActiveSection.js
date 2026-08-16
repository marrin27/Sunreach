import { NAVIGATION_REGISTRY, resolveNavigationSectionLabelFromPath } from "@/application/navigation/sections";
/**
 * Resolves the sidebar active section for a route.
 *
 * Profile routes can originate from several sections, so navigation state and
 * return-path context are consulted before falling back to path matching.
 *
 * @param {Object} config - Active section config.
 * @param {string} [config.pathname=""] - Current pathname.
 * @param {Object|null} [config.state=null] - Navigation state.
 * @param {Object|null} [config.navigationContext=null] - Query-derived navigation context.
 * @returns {string} Active section label.
 */
export default function resolveActiveSection({ pathname = "", state = null, navigationContext = null }) {
  if (pathname.startsWith("/u/")) {
    if (state?.profileEntryPoint === "sidebar-menu") {
      return NAVIGATION_REGISTRY.find((entry) => entry.id === "profile")?.label ?? "";
    }

    return state?.sidebarSection
      ?? resolveNavigationSectionLabelFromPath(navigationContext?.nonMediaReturnTo ?? navigationContext?.returnTo ?? "")
      ?? "";
  }

  return resolveNavigationSectionLabelFromPath(pathname);
}
