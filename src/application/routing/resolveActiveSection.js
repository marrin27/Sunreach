import { resolveNavigationSectionLabelFromPath } from "@/application/routing/navigationRegistry";

export default function resolveActiveSection({ pathname = "", state = null, navigationContext = null }) {
  if (pathname.startsWith("/@")) {
    if (state?.profileEntryPoint === "sidebar-menu") {
      return "Perfil";
    }

    return state?.sidebarSection
      ?? resolveNavigationSectionLabelFromPath(navigationContext?.nonMediaReturnTo ?? navigationContext?.returnTo ?? "")
      ?? "";
  }

  return resolveNavigationSectionLabelFromPath(pathname);
}
