import { useEffect, useMemo, useRef, useState } from "react";
import { useClientLocation, useClientNavigate } from "@/application/routing/clientNavigation";
import { AppShellProvider } from "@/application/appShell/context/AppShellContext";
import { FeedInteractionProvider } from "@/components/feeds/behavior/context/FeedInteractionContext";
import resolveActiveSection from "@/application/appShell/resolveActiveSection";
import { resolveSafeReturnPath } from "@/application/routing/query";
import { EXPLORE_PATH, HOME_PATH, LOGIN_PATH } from "@/application/routing/paths";
import { buildTrendPath, getPathForSection } from "@/application/routing/viewPaths";
import {
  buildAuthenticatedProfileNavigationPath,
  buildProfileNavigationPath,
} from "@/application/navigation/bridges/profile/profileNavigation";
import { logoutAuthenticatedSession } from "@/application/auth/authApi";
import {
  buildLoginPath,
  hasClientAuthSession,
  readClientAuthUser,
} from "@/application/auth/authSession";

function normalizeSectionPath(section) {
  const normalized = String(section ?? "").trim();
  if (!normalized) return null;
  if (normalized.toLowerCase() === "perfil" || normalized.toLowerCase() === "profile") {
    const authenticatedUser = readClientAuthUser();
    if (authenticatedUser) {
      return buildAuthenticatedProfileNavigationPath(authenticatedUser);
    }
    // Navigate to generic profile route; the Profile page will show
    // "perfil no disponible" fallback if user data is still loading
    return getPathForSection(normalized);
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

function createDisabledFeedNavigationContract() {
  const closeFeedSelection = ({ fallbackPath = HOME_PATH } = {}) => fallbackPath;

  return {
    openFeedDetail: () => null,
    openFeedMedia: () => null,
    closeFeedSelection,
    closeFeedDetail: closeFeedSelection,
    closeFeedMedia: closeFeedSelection,
  };
}

export default function BrowserRouteHost({ children }) {
  const location = useClientLocation();
  const navigate = useClientNavigate();
  const pathname = location.pathname || "/";
  const search = location.search || "";
  const searchParams = useMemo(() => new URLSearchParams(search), [search]);
  const [pendingSearchQuery, setPendingSearchQuery] = useState(null);
  const [pendingSearchInput, setPendingSearchInput] = useState(null);
  const [feedNavigationContract, setFeedNavigationContract] = useState(() =>
    createDisabledFeedNavigationContract()
  );
  const feedContractLoadedRef = useRef(false);

  useEffect(() => {
    if (pathname === LOGIN_PATH || hasClientAuthSession()) return;
    navigate(buildLoginPath(`${pathname}${search}`), { replace: true });
  }, [navigate, pathname, search]);

  const appShellValue = useMemo(() => {
    const returnToParam = searchParams.get("returnTo");
    const authenticatedUser = readClientAuthUser();
    const authenticatedUserId = String(authenticatedUser?.id ?? authenticatedUser?._id ?? "").trim();
    const activeSection = resolveActiveSection({
      pathname,
      state: null,
      navigationContext: { returnTo: returnToParam, nonMediaReturnTo: returnToParam },
    });

    return {
      activeSection,
      onNavigateSection: (section) => {
        const targetPath = normalizeSectionPath(section);
        if (targetPath) navigate(targetPath);
      },
      onLogout: () => {
        logoutAuthenticatedSession().finally(() => {
          navigate(LOGIN_PATH);
        });
      },
      onRequestAddNews: () => {},
      onOpenProfile: (profileOrEvent, maybeProfile) => {
        const resolvedUser = resolveProfileFromOpenArgs(profileOrEvent, maybeProfile);
        const currentPath = `${pathname}${search}`;
        const targetProfilePath = buildProfileNavigationPath(resolvedUser, {
          currentPath,
          fallbackPath: HOME_PATH,
        });
        if (targetProfilePath) navigate(targetProfilePath);
      },
      onCloseProfile: () => {
        navigate(resolveSafeReturnPath(returnToParam, HOME_PATH), { replace: true });
      },
      isProfileNavActive:
        Boolean(authenticatedUserId) &&
        pathname.startsWith("/u/") &&
        searchParams.get("userId") === authenticatedUserId,
      onOpenTrend: (trendId) => navigate(buildTrendPath(trendId)),
      onCloseTrend: () => navigate(EXPLORE_PATH),
      pendingSearchQuery,
      pendingSearchInput,
      onPendingSearchHandled: () => setPendingSearchQuery(null),
      onPendingSearchInputHandled: () => setPendingSearchInput(null),
      onExitExploreSearch: () => {},
      onPrefillExploreSearch: (query) => {
        const normalizedQuery = String(query ?? "").trim();
        setPendingSearchInput(normalizedQuery || null);
        navigate(EXPLORE_PATH);
      },
      onSubmitGlobalSearch: (query) => {
        const normalizedQuery = String(query ?? "").trim();
        setPendingSearchInput(null);
        setPendingSearchQuery(normalizedQuery || null);
        navigate(EXPLORE_PATH);
      },
    };
  }, [navigate, pathname, pendingSearchInput, pendingSearchQuery, search, searchParams]);

  useEffect(() => {
    if (feedContractLoadedRef.current) return;
    feedContractLoadedRef.current = true;

    import("@/application/navigation/bridges/feed/feedNavigationContract").then((module) => {
      setFeedNavigationContract(() =>
        module.createFeedNavigationContract({
          activeSection: appShellValue.activeSection,
          navigateToPath: (targetPath, navigateOptions = {}) => {
            if (!targetPath) return;
            navigate(targetPath, { replace: Boolean(navigateOptions?.replace) });
          },
        })
      );
      }).catch(() => {
      // Keep the disabled fallback contract if the chunk fails to load.
      });
  }, [appShellValue.activeSection, navigate]);

  return (
    <AppShellProvider value={appShellValue}>
      <FeedInteractionProvider
        openFeedDetail={feedNavigationContract.openFeedDetail}
        openFeedMedia={feedNavigationContract.openFeedMedia}
        closeFeedSelection={feedNavigationContract.closeFeedSelection}
        closeFeedDetail={feedNavigationContract.closeFeedDetail}
        closeFeedMedia={feedNavigationContract.closeFeedMedia}
      >
        {children}
      </FeedInteractionProvider>
    </AppShellProvider>
  );
}
