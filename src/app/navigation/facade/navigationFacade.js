import {
  NAVIGATION_DESTINATIONS,
  resolveDestinationId,
  sectionFromDestination,
} from "../adapters/destinationAdapter";
import {
  getPathFromSection,
  getRouteStateFromPath,
  normalizeAppPath,
} from "../core/navigationEngine";

function resolveSectionInput(sectionInput) {
  const destinationId = resolveDestinationId(sectionInput);
  if (!destinationId || destinationId === NAVIGATION_DESTINATIONS.MORE) {
    return null;
  }

  return sectionFromDestination(destinationId) ?? null;
}

export function createNavigationFacade({ navigateToPath } = {}) {
  const navigate = (path, options) => {
    if (!path || typeof navigateToPath !== "function") {
      return null;
    }

    navigateToPath(path, options);
    return path;
  };

  return {
    normalizePath(pathname) {
      return normalizeAppPath(pathname);
    },
    getRouteState(pathname, options = {}) {
      return getRouteStateFromPath(pathname, options);
    },
    getPathFromSection(sectionId, options = {}) {
      return getPathFromSection(sectionId, options);
    },
    goToSection(sectionInput, options = {}) {
      const resolvedSection = resolveSectionInput(sectionInput);
      if (!resolvedSection) {
        return null;
      }

      return {
        sectionId: resolvedSection,
        path: navigate(
          getPathFromSection(resolvedSection, options?.tab ? { tab: options.tab } : {}),
          options.navigateOptions
        ),
      };
    },
    openProfile(handle, tab, options = {}) {
      return {
        sectionId: "Perfil",
        path: navigate(
          getPathFromSection("Perfil", {
            profileHandle: handle,
            ...(tab ? { profileTab: tab } : {}),
          }),
          options.navigateOptions
        ),
      };
    },
    openTrend(trendId, options = {}) {
      return {
        sectionId: "Explorar",
        trendId: trendId ?? null,
        path: navigate(
          getPathFromSection("Explorar", trendId ? { trendId } : {}),
          options.navigateOptions
        ),
      };
    },
    openFeed() {
      return null;
    },
    closeFeed({ fallbackPath = "/home" } = {}) {
      return fallbackPath;
    },
  };
}

export default createNavigationFacade;
