import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useClientLocation, useClientNavigate } from "@/application/routing/clientNavigation";
import { AppShellProvider } from "@/application/appShell/context/AppShellContext";
import { PostInteractionProvider } from "@/components/posts/behavior/context/PostInteractionContext";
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

export default function BrowserRouteHost({ children }) {
  const location = useClientLocation();
  const navigate = useClientNavigate();
  const pathname = location.pathname || "/";
  const search = location.search || "";
  const searchParams = useMemo(() => new URLSearchParams(search), [search]);
  const authenticatedUser = useAuthenticatedUser();
  const [pendingSearchQuery, setPendingSearchQuery] = useState(null);
  const [pendingSearchInput, setPendingSearchInput] = useState(null);
  const [postNavigationContract, setPostNavigationContract] = useState(() =>
    createDisabledPostNavigationContractFallback()
  );
  const postContractLoadedRef = useRef(false);

  const authenticatedUserId = String(authenticatedUser?.id ?? authenticatedUser?._id ?? "").trim();
  const returnToParam = searchParams.get("returnTo");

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

  // Handlers that depend on pathname/search — only recreated when those change.
  const onOpenProfile = useCallback((profileOrEvent, maybeProfile) => {
    const resolvedUser = resolveProfileFromOpenArgs(profileOrEvent, maybeProfile);
    const currentPath = `${pathname}${search}`;
    const targetProfilePath = buildProfileNavigationPath(resolvedUser, {
      currentPath,
      fallbackPath: HOME_PATH,
    });
    if (targetProfilePath) navigate(targetProfilePath);
  }, [pathname, search, navigate]);

  const onCloseProfile = useCallback(() => {
    navigate(resolveSafeReturnPath(returnToParam, HOME_PATH), { replace: true });
  }, [navigate, returnToParam]);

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
    if (postContractLoadedRef.current) return;
    postContractLoadedRef.current = true;

    import("@/application/navigation/bridges/post/postNavigationContract")
      .then((module) => {
        const factory = module.createPostNavigationContract || module.default;
        setPostNavigationContract(() =>
          factory({
            activeSection: appShellValue.activeSection,
            activeUserHandle: authenticatedUser?.handle || authenticatedUser?.username || null,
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
            getCurrentPath: () => `${pathname}${search}`,
          })
        );
      })
      .catch((error) => {
        // Keep the disabled fallback contract if the chunk fails to load.
        // eslint-disable-next-line no-console
        console.warn("Post navigation contract chunk failed to load; using disabled fallback", error);
        setPostNavigationContract(() => createDisabledPostNavigationContractFallback());
      });
  }, [
    appShellValue.activeSection,
    navigate,
    authenticatedUser?.handle,
    authenticatedUser?.username,
    pathname,
    search,
  ]);

  return (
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
  );
}
