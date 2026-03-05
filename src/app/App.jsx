import { useCallback, useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useViewStateRegistry } from "../shared/contexts/ViewStateContext";
import { useProfileNavigationController } from "../shared/contexts/ProfileNavigationContext";
import {
  CURRENT_PROFILE_HANDLE,
  getProfileByHandle,
  normalizeProfileHandle,
} from "../shared/data/profiles";
import {
  NAVIGATION_DESTINATIONS,
  resolveDestinationId,
  sectionFromDestination,
} from "./navigation/adapters/destinationAdapter";
import { useAppNavigationController } from "./navigation/controllers/useAppNavigationController";
import { useComposerReturnController } from "./navigation/controllers/useComposerReturnController";
import { AppRoutes } from "./routes";
import { getPathFromSection } from "./navigation/adapters/sectionRouteAdapter";
import {
  defaultForosState,
  resolveViewFallbackById,
  useAppViewStateStore,
} from "./state/appViewStateStore";
import { useRouteStateBridge } from "./navigation/hooks/useRouteStateBridge";
import { useShellProps } from "./composition/useShellProps";

export default function App() {
  const navigate = useNavigate();
  const location = useLocation();
  const loginPath = "/login";

  const [isAuthenticated, setIsAuthenticated] = useState(() =>
    Boolean(typeof window !== "undefined" && localStorage.getItem("token"))
  );
  const [activeSection, setActiveSection] = useState("Inicio");
  const [activeTrendId, setActiveTrendId] = useState(null);
  const [pendingSearchQuery, setPendingSearchQuery] = useState(null);

  const { rememberViewState, getViewState, resetViewStateRegistry } = useViewStateRegistry();

  const {
    activeProfileHandle,
    profileFallbackData,
    profileReturnInfo,
    openOwnProfile,
    openProfile,
    closeProfile,
    resetProfileNavigation,
    hydrateProfileRoute,
  } = useProfileNavigationController({
    activeSection,
    activeTrendId,
    setActiveSection,
    setActiveTrendId,
    setPendingSearchQuery,
    rememberViewState,
    getViewState,
    resolveViewFallback: resolveViewFallbackById,
  });

  const navigateToPath = useCallback(
    (path, options) => {
      if (!path) return;
      navigate(path, options);
    },
    [navigate]
  );

  const { routeInfo, resolvedActiveSection } = useRouteStateBridge({
    pathname: location.pathname,
    isAuthenticated,
    activeSection,
    setActiveSection,
    activeTrendId,
    setActiveTrendId,
    hydrateProfileRoute,
    resetProfileNavigation,
  });

  const handleOpenOwnProfile = useCallback(() => {
    openOwnProfile();
    navigateToPath(getPathFromSection("Perfil", { profileHandle: CURRENT_PROFILE_HANDLE }));
  }, [navigateToPath, openOwnProfile]);

  const handleOpenProfile = useCallback(
    (profile, options = {}) => {
      if (!profile) return;
      openProfile(profile, options);
      const normalizedHandle = normalizeProfileHandle(
        profile.handle,
        profile.id ?? CURRENT_PROFILE_HANDLE
      );
      navigateToPath(getPathFromSection("Perfil", { profileHandle: normalizedHandle }));
    },
    [navigateToPath, openProfile]
  );

  const handleCloseProfile = useCallback(() => {
    const returnViewId = profileReturnInfo?.originViewId;
    const returnSection = profileReturnInfo?.originSection;
    const returnHandle = profileReturnInfo?.profileHandle;

    closeProfile();

    if (returnViewId?.startsWith("profile:")) {
      const profileHandle = returnHandle ?? returnViewId.replace("profile:", "");
      navigateToPath(getPathFromSection("Perfil", { profileHandle }));
      return;
    }

    if (returnViewId?.startsWith("trend-")) {
      navigateToPath(
        getPathFromSection("Explorar", { trendId: returnViewId.replace("trend-", "") })
      );
      return;
    }

    if (returnViewId === "explore" || returnViewId === "explore-search") {
      navigateToPath(getPathFromSection("Explorar"));
      return;
    }

    if (returnSection) {
      navigateToPath(getPathFromSection(returnSection));
      return;
    }

    navigateToPath(getPathFromSection("Inicio"));
  }, [closeProfile, navigateToPath, profileReturnInfo]);

  const composerController = useComposerReturnController({
    activeSection,
    activeProfileHandle,
    activeTrendId,
    rememberViewState,
    navigateToPath,
    getPathFromSection,
    setActiveSection,
    setActiveTrendId,
    setPendingSearchQuery,
    resetProfileNavigation,
    handleOpenProfile,
    getProfileByHandle,
    normalizeProfileHandle,
    currentProfileHandle: CURRENT_PROFILE_HANDLE,
  });

  const navigationController = useAppNavigationController({
    activeSection,
    setActiveSection,
    activeTrendId,
    setActiveTrendId,
    rememberViewState,
    resetProfileNavigation,
    navigateToPath,
    getPathFromSection,
    handleOpenOwnProfile,
    resolveDestinationId,
    sectionFromDestination,
    navigationDestinations: NAVIGATION_DESTINATIONS,
    defaultForosState,
    normalizeProfileHandle,
    activeProfileHandle,
    currentProfileHandle: CURRENT_PROFILE_HANDLE,
    handleOpenProfile,
    getProfileByHandle,
    clearComposerReturnContext: () => composerController.resetComposerState(),
    clearComposerForumContext: () => composerController.resetComposerState(),
    setPendingComposer: (value) => {
      if (!value) {
        composerController.handleComposerIntentHandled();
      }
    },
    pendingSearchQuery,
    setPendingSearchQuery,
  });

  const handleLogout = useCallback(() => {
    setIsAuthenticated(false);
    setActiveSection("Inicio");
    composerController.resetComposerState();
    setActiveTrendId(null);
    setPendingSearchQuery(null);
    resetViewStateRegistry();
    navigationController.clearSearchFlow();
    resetProfileNavigation();
    navigateToPath(loginPath, { replace: true });
  }, [
    composerController,
    loginPath,
    navigateToPath,
    navigationController,
    resetProfileNavigation,
    resetViewStateRegistry,
  ]);

  const shellProps = useShellProps({
    activeSection,
    resolvedActiveSection,
    activeTrendId,
    activeProfileHandle,
    profileFallbackData,
    profileReturnInfo,
    normalizeProfileHandle,
    currentProfileHandle: CURRENT_PROFILE_HANDLE,
    composerController,
    navigationController,
    handleLogout,
    handleOpenOwnProfile,
    handleOpenProfile,
    handleCloseProfile,
    resetProfileNavigation,
    navigateToPath,
    rememberViewState,
  });

  const viewStateStore = useAppViewStateStore({
    getViewState,
    rememberViewState,
    routeInfo,
    activeTrendId,
    activeProfileHandle,
  });

  useEffect(() => {
    function handleStorage() {
      setIsAuthenticated(Boolean(localStorage.getItem("token")));
    }

    window.addEventListener("storage", handleStorage);
    return () => window.removeEventListener("storage", handleStorage);
  }, []);

  useEffect(() => {
    if (!isAuthenticated) {
      setActiveSection("Inicio");
      composerController.resetComposerState();
      setActiveTrendId(null);
      setPendingSearchQuery(null);
      navigationController.clearSearchFlow();
      resetProfileNavigation();
    }
  }, [isAuthenticated, navigationController, composerController, resetProfileNavigation]);

  const resolveLoginRedirectPath = useCallback(() => {
    const stateFrom = location.state?.from;
    const stateFromPath = stateFrom?.pathname;

    if (typeof stateFromPath === "string" && stateFromPath && stateFromPath !== loginPath) {
      return stateFromPath;
    }

    const restoredPath = routeInfo.path;
    if (typeof restoredPath === "string" && restoredPath && restoredPath !== loginPath) {
      return restoredPath;
    }

    return getPathFromSection("Inicio");
  }, [location.state, loginPath, routeInfo.path]);

  const handleLogin = useCallback(() => {
    setIsAuthenticated(true);
    navigateToPath(resolveLoginRedirectPath(), { replace: true });
  }, [navigateToPath, resolveLoginRedirectPath]);

  return (
    <AppRoutes
      isAuthenticated={isAuthenticated}
      onLogin={handleLogin}
      loginRedirectPath={resolveLoginRedirectPath()}
      shellProps={shellProps}
      routeContext={{
        routeInfo,
        currentProfileHandle: CURRENT_PROFILE_HANDLE,
        activeProfileHandle,
        profileFallbackData,
        profileReturnInfo,
        composerController,
        navigationController,
        rememberViewState,
        ...viewStateStore,
      }}
    />
  );
}
