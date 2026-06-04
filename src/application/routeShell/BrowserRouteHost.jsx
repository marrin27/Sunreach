import { useEffect, useMemo, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { AppShellProvider } from "@/application/routeShell/context/AppShellContext";
import { FeedInteractionProvider } from "@/components/feeds/behavior/context/FeedInteractionContext";
import resolveActiveSection from "@/application/routeShell/resolveActiveSection";
import { resolveSafeReturnPath } from "@/application/navigation/query";
import { EXPLORE_PATH, HOME_PATH, LOGIN_PATH } from "@/application/navigation/paths";
import { buildTrendPath, getPathForSection } from "@/application/navigation/viewPaths";
import {
  buildAuthenticatedProfileNavigationPath,
  buildProfileNavigationPath,
} from "@/application/routeAdapters/profile/profileNavigation";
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
    return buildAuthenticatedProfileNavigationPath(readClientAuthUser());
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
  const location = useLocation();
  const navigate = useNavigate();
  const pathname = location.pathname || "/";
  const search = location.search || "";
  const searchParams = useMemo(() => new URLSearchParams(search), [search]);
  const searchText = search.replace(/^\?/, "");
  const [pendingSearchQuery, setPendingSearchQuery] = useState(null);
  const [pendingSearchInput, setPendingSearchInput] = useState(null);
  const [feedNavigationContract, setFeedNavigationContract] = useState(() =>
    createDisabledFeedNavigationContract()
  );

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
        const resolvedProfile = resolveProfileFromOpenArgs(profileOrEvent, maybeProfile);
        const currentPath = `${pathname}${search}`;
        const targetProfilePath = buildProfileNavigationPath(resolvedProfile, {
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
        pathname.startsWith("/@") &&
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
    let isMounted = true;

    import("@/features/feeds/routing/feedNavigationContract").then((module) => {
      if (!isMounted) return;
      setFeedNavigationContract(() =>
        module.createFeedNavigationContract({
          activeSection: appShellValue.activeSection,
          navigateToPath: (targetPath, navigateOptions = {}) => {
            if (!targetPath) return;
            navigate(targetPath, { replace: Boolean(navigateOptions?.replace) });
          },
        })
      );
    });

    return () => {
      isMounted = false;
    };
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
