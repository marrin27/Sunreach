import {
  NAVIGATION_DESTINATIONS,
  resolveDestinationId,
  sectionFromDestination,
} from "../adapters/destinationAdapter";
import {
  getPathFromSection,
  getRouteStateFromPath,
  normalizeAppPath,
} from "../adapters/sectionRouteAdapter";
import { createFeedNavigationContract } from "../../../shared/navigation/feedNavigationContract";

function resolveSectionInput(sectionInput) {
  const destinationId = resolveDestinationId(sectionInput);
  if (!destinationId || destinationId === NAVIGATION_DESTINATIONS.MORE) {
    return null;
  }

  return sectionFromDestination(destinationId) ?? null;
}

export function createNavigationFacade({ navigateToPath, rememberViewState, getViewState } = {}) {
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
    openFeed(payload = {}, context = {}) {
      return createFeedNavigationContract({
        activeSection: context.activeSection,
        activeTrendId: context.activeTrendId,
        activeProfileHandle: context.activeProfileHandle,
        getViewState,
        rememberViewState,
        navigateToPath,
      }).openFeedDetail(payload);
    },
    closeFeed(payload = {}) {
      return createFeedNavigationContract({
        getViewState,
        rememberViewState,
        navigateToPath,
      }).closeFeedDetail(payload);
    },
  };
}

export default createNavigationFacade;
