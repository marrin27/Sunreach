import { useCallback, useEffect, useMemo, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useViewStateRegistry } from "../shared/contexts/ViewStateContext";
import { useProfileNavigationController } from "../shared/contexts/ProfileNavigationContext";
import {
  CURRENT_PROFILE_HANDLE,
  getProfileByHandle,
  normalizeProfileHandle,
} from "../shared/data/profiles";
import { useAppNavigationController } from "./navigation/controllers/useAppNavigationController";
import { useComposerReturnController } from "./navigation/controllers/useComposerReturnController";
import { AppRoutes } from "./routes";
import {
  defaultForosState,
  resolveViewFallbackById,
  useAppViewStateStore,
} from "./state/appViewStateStore";
import { useRouteStateBridge } from "./navigation/hooks/useRouteStateBridge";
import { useShellProps } from "./composition/useShellProps";
import { normalizeDetailOrigin } from "../shared/navigation/feedNavigationContract";
import { createNavigationFacade } from "./navigation/facade/navigationFacade";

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

  const normalizedDetailOrigin = useMemo(
    () => normalizeDetailOrigin(location.state?.detailOrigin ?? null),
    [location.state]
  );

  const navigationFacade = useMemo(
    () =>
      createNavigationFacade({
        navigateToPath,
        rememberViewState,
        getViewState,
      }),
    [getViewState, navigateToPath, rememberViewState]
  );

  const { routeInfo, resolvedActiveSection } = useRouteStateBridge({
    navigationFacade,
    pathname: `${location.pathname}${location.search ?? ""}`,
    isAuthenticated,
    setActiveSection,
    setActiveTrendId,
    hydrateProfileRoute,
    resetProfileNavigation,
    detailOrigin: normalizedDetailOrigin,
  });

  const handleOpenOwnProfile = useCallback(() => {
    openOwnProfile();
    navigationFacade.openProfile(CURRENT_PROFILE_HANDLE);
  }, [navigationFacade, openOwnProfile]);

  const handleOpenProfile = useCallback(
    (profile, options = {}) => {
      if (!profile) return;
      const resolvedProfile = getProfileByHandle(profile.handle, profile) ?? profile;
      openProfile(resolvedProfile, options);
      const normalizedHandle = normalizeProfileHandle(
        resolvedProfile.handle,
        resolvedProfile.id ?? CURRENT_PROFILE_HANDLE
      );
      const canonicalHandle = resolvedProfile.handle ?? normalizedHandle;
      navigationFacade.openProfile(canonicalHandle);
    },
    [navigationFacade, openProfile]
  );

  const handleCloseProfile = useCallback(() => {
    const returnViewId = profileReturnInfo?.originViewId;
    const returnSection = profileReturnInfo?.originSection;
    const returnHandle = profileReturnInfo?.profileHandle;

    closeProfile();

    if (returnViewId?.startsWith("profile:")) {
      const profileHandle = returnHandle ?? returnViewId.replace("profile:", "");
      navigationFacade.openProfile(profileHandle);
      return;
    }

    if (returnViewId?.startsWith("trend-")) {
      navigationFacade.openTrend(returnViewId.replace("trend-", ""));
      return;
    }

    if (returnViewId === "explore" || returnViewId === "explore-search") {
      navigationFacade.openTrend(null);
      return;
    }

    if (returnSection) {
      navigationFacade.goToSection(returnSection);
      return;
    }

    navigationFacade.goToSection("Inicio");
  }, [closeProfile, navigationFacade, profileReturnInfo]);

  const composerController = useComposerReturnController({
    activeSection,
    activeProfileHandle,
    activeTrendId,
    rememberViewState,
    navigateToPath,
    getPathFromSection: navigationFacade.getPathFromSection,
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
    setActiveTrendId,
    rememberViewState,
    resetProfileNavigation,
    navigationFacade,
    handleOpenOwnProfile,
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

  const resetComposerState = composerController.resetComposerState;
  const clearSearchFlow = navigationController.clearSearchFlow;

  const handleLogout = useCallback(() => {
    setIsAuthenticated(false);
    resetComposerState();
    setActiveTrendId(null);
    setPendingSearchQuery(null);
    resetViewStateRegistry();
    clearSearchFlow();
    resetProfileNavigation();
    navigateToPath(loginPath, { replace: true });
  }, [
    clearSearchFlow,
    loginPath,
    navigateToPath,
    resetComposerState,
    resetProfileNavigation,
    resetViewStateRegistry,
  ]);

  const shellProps = useShellProps({
    activeSection: resolvedActiveSection,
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
    navigationFacade,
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
      resetComposerState();
      setActiveTrendId(null);
      setPendingSearchQuery(null);
      clearSearchFlow();
      resetProfileNavigation();
    }
  }, [isAuthenticated, clearSearchFlow, resetComposerState, resetProfileNavigation]);

  return (
    <AppRoutes
      shellProps={shellProps}
      auth={{
        isAuthenticated,
        onLogin: () => {
          setIsAuthenticated(true);
        },
      }}
      locationPathname={`${location.pathname}${location.search ?? ""}`}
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
