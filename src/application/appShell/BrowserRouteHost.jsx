import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { useClientLocation, useClientNavigate } from "@/application/routing/clientNavigation";
import { AppShellProvider } from "@/application/appShell/context/AppShellContext";
import { PostInteractionProvider } from "@/components/posts/behavior/contexts/PostInteractionContext";
import resolveActiveSection from "@/application/appShell/resolveActiveSection";
import { resolveNavigationId } from "@/application/navigation/sections";
import { resolveSafeReturnPath } from "@/application/routing/query";
import { EXPLORE_PATH, HOME_PATH, LOGIN_PATH } from "@/application/routing/paths";
import { buildTrendPath, getPathForSection } from "@/application/routing/viewPaths";
import {
  buildAuthenticatedProfileNavigationPath,
  buildProfileNavigationPath,
} from "@/application/navigation/bridges/profile/profileNavigation";
import { logoutAuthenticatedSession } from "@/application/auth/authApi";
import {
  readClientAuthUser,
} from "@/application/auth/authSession";
import { useAuthenticatedUser } from "@/application/auth/useAuthenticatedUser";
import { createDisabledPostNavigationResult } from "@/application/navigation/bridges/post/postNavigationContract";

function normalizeSectionPath(section) {
  const normalized = String(section ?? "").trim();
  if (!normalized) return null;
  if (resolveNavigationId(normalized) === "profile") {
    const authenticatedUser = readClientAuthUser();
    if (authenticatedUser) {
      return buildAuthenticatedProfileNavigationPath(authenticatedUser);
    }
    // Navigate to generic profile route; the Profile page will show
    // "profile unavailable" fallback if user data is still loading
    return getPathForSection(() => normalized);
  }
  return getPathForSection(normalized);
}

function resolveProfileFromOpenArgs(profileOrEvent, maybeProfile) {
  const hasEventShape =
    profileOrEvent && typeof profileOrEvent === "object" && typeof profileOrEvent.stopPropagation === "function";

  if (hasEventShape) {
    profileOrEvent.stopPropagation();
    return maybeProfile ?? null;
  }

  return profileOrEvent ?? maybeProfile ?? null;
}

function createDisabledPostNavigationContractFallback() {
  return createDisabledPostNavigationResult();
}

const BrowserRouteHostPresenceContext = createContext(false);

/**
 * Keeps the persistent application shell synchronized with the active route.
 *
 * Centralizes sidebar navigation, profile actions, trends, search, and the
 * post navigation contract. Callbacks remain stable when pathname or query
 * parameters change; `latestRouteRef` supplies the newest route value without
 * reinitializing complete shell consumers.
 *
 * @param {Object} props Component props.
 * @param {import("react").ReactNode} props.children Route rendered by the host.
 * @returns {import("react").ReactElement} Shell provider and route content.
 */
function BrowserRouteHostRoot({ children }) {
  const location = useClientLocation();
  const routerNavigate = useClientNavigate();
  const pathname = location.pathname || "/";
  const search = location.search || "";
  const searchParams = useMemo(() => new URLSearchParams(search), [search]);
  const latestRouteRef = useRef({
    navigate: routerNavigate,
    path: `${pathname}${search}`,
    returnTo: searchParams.get("returnTo"),
  });
  const navigate = useCallback((...args) => latestRouteRef.current.navigate(...args), []);
  const authenticatedUser = useAuthenticatedUser();
  const [pendingSearchQuery, setPendingSearchQuery] = useState(null);
  const [pendingSearchInput, setPendingSearchInput] = useState(null);
  const [postContractFactory, setPostContractFactory] = useState(null);

  const authenticatedUserId = String(authenticatedUser?.id ?? authenticatedUser?._id ?? "").trim();
  const returnToParam = searchParams.get("returnTo");

  useLayoutEffect(() => {
    latestRouteRef.current = {
      navigate: routerNavigate,
      path: `${pathname}${search}`,
      returnTo: returnToParam,
    };
  }, [pathname, returnToParam, routerNavigate, search]);

  const activeSection = resolveActiveSection({
    pathname,
    state: location.state ?? null,
    navigationContext: { returnTo: returnToParam, nonMediaReturnTo: returnToParam },
  });

  // Stable handlers that do not depend on pathname/search.
  // These are memoized individually so a tab change (which mutates pathname)
  // does not recreate every handler and force all useAppShell() consumers
  // to re-render, which was causing the explore freeze.
  const onNavigateSection = useCallback((section) => {
    const targetPath = normalizeSectionPath(section);
    if (targetPath) navigate(targetPath);
  }, [navigate]);

  const onLogout = useCallback(() => {
    logoutAuthenticatedSession().finally(() => {
      navigate(LOGIN_PATH);
    });
  }, [navigate]);

  const onRequestAddPost = useCallback((payload = {}) => {
    const composeQuery = payload?.presetPost ? `?compose=1&preset=${encodeURIComponent(JSON.stringify(payload.presetPost))}` : "?compose=1";
    navigate(`${HOME_PATH}${composeQuery}`);
  }, [navigate]);

  const onOpenTrend = useCallback((trendId) => navigate(buildTrendPath(trendId)), [navigate]);

  const onCloseTrend = useCallback(() => navigate(EXPLORE_PATH), [navigate]);

  const onPendingSearchHandled = useCallback(() => setPendingSearchQuery(null), []);
  const onPendingSearchInputHandled = useCallback(() => setPendingSearchInput(null), []);

  // Read the latest route from a ref so persistent shell consumers keep stable
  // handlers as the active pathname and query string change.
  const onOpenProfile = useCallback((profileOrEvent, maybeProfile) => {
    const resolvedUser = resolveProfileFromOpenArgs(profileOrEvent, maybeProfile);
    const targetProfilePath = buildProfileNavigationPath(resolvedUser, {
      currentPath: latestRouteRef.current.path,
      fallbackPath: HOME_PATH,
    });
    if (targetProfilePath) navigate(targetProfilePath);
  }, [navigate]);

  const onCloseProfile = useCallback(() => {
    navigate(resolveSafeReturnPath(latestRouteRef.current.returnTo, HOME_PATH), { replace: true });
  }, [navigate]);

  const onPrefillExploreSearch = useCallback((query) => {
    const normalizedQuery = String(query ?? "").trim();
    setPendingSearchInput(normalizedQuery || null);
    navigate(EXPLORE_PATH);
  }, [setPendingSearchInput, navigate]);

  const onSubmitGlobalSearch = useCallback((query) => {
    const normalizedQuery = String(query ?? "").trim();
    setPendingSearchInput(null);
    setPendingSearchQuery(normalizedQuery || null);
    navigate(EXPLORE_PATH);
  }, [setPendingSearchInput, setPendingSearchQuery, navigate]);

  const isProfileNavActive =
    Boolean(authenticatedUserId) &&
    pathname.startsWith("/u/") &&
    searchParams.get("userId") === authenticatedUserId;

  const appShellValue = useMemo(
    () => ({
      activeSection,
      onNavigateSection,
      onLogout,
      onRequestAddPost,
      onOpenProfile,
      onCloseProfile,
      isProfileNavActive,
      onOpenTrend,
      onCloseTrend,
      pendingSearchQuery,
      pendingSearchInput,
      onPendingSearchHandled,
      onPendingSearchInputHandled,
      onPrefillExploreSearch,
      onSubmitGlobalSearch,
    }),
    [
      activeSection,
      onNavigateSection,
      onLogout,
      onRequestAddPost,
      onOpenProfile,
      onCloseProfile,
      isProfileNavActive,
      onOpenTrend,
      onCloseTrend,
      pendingSearchQuery,
      pendingSearchInput,
      onPendingSearchHandled,
      onPendingSearchInputHandled,
      onPrefillExploreSearch,
      onSubmitGlobalSearch,
    ]
  );

  useEffect(() => {
    let isMounted = true;
    import("@/application/navigation/bridges/post/postNavigationContract")
      .then((module) => {
        if (!isMounted) return;
        setPostContractFactory(() => module.createPostNavigationContract || module.default);
      })
      .catch((error) => {
        // Keep the disabled fallback contract if the chunk fails to load.
        // eslint-disable-next-line no-console
        console.warn("Post navigation contract chunk failed to load; using disabled fallback", error);
      });
    return () => {
      isMounted = false;
    };
  }, []);

  const activeUserHandle = authenticatedUser?.handle || authenticatedUser?.username || null;
  const postNavigationContract = useMemo(() => {
    if (!postContractFactory) return createDisabledPostNavigationContractFallback();
    return postContractFactory({
      activeSection,
      activeUserHandle,
      activeTrendId: null,
      getViewState: undefined,
      rememberViewState: undefined,
      navigateToPath: (targetPath, navigateOptions = {}) => {
        if (!targetPath) return;
        const options = { replace: Boolean(navigateOptions?.replace) };
        if (navigateOptions?.state !== undefined) {
          options.state = navigateOptions.state;
        }
        navigate(targetPath, options);
      },
      getCurrentPath: () => latestRouteRef.current.path,
    });
  }, [activeSection, activeUserHandle, navigate, postContractFactory]);

  return (
    <BrowserRouteHostPresenceContext.Provider value={true}>
      <AppShellProvider value={appShellValue}>
        <PostInteractionProvider
          openPostDetail={postNavigationContract.openPostDetail}
          openPostMedia={postNavigationContract.openPostMedia}
          closePostSelection={postNavigationContract.closePostSelection}
          closePostDetail={postNavigationContract.closePostDetail}
          closePostMedia={postNavigationContract.closePostMedia}
        >
          {children}
        </PostInteractionProvider>
      </AppShellProvider>
    </BrowserRouteHostPresenceContext.Provider>
  );
}

/**
 * Public browser-route host boundary.
 *
 * If a host provider is already present in the React tree, this component
 * avoids creating a nested provider and renders the children unchanged.
 *
 * @param {Object} props Component props.
 * @param {import("react").ReactNode} props.children Content that uses app-shell state.
 * @returns {import("react").ReactElement} Existing or newly created route host content.
 */
export default function BrowserRouteHost({ children }) {
  const isNested = useContext(BrowserRouteHostPresenceContext);
  if (isNested) return <>{children}</>;
  return <BrowserRouteHostRoot>{children}</BrowserRouteHostRoot>;
}
