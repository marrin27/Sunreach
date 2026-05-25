"use client";

import { Suspense, useEffect, useMemo, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { AppShellProvider } from "@/application/routeShell/context/AppShellContext";
import { FeedInteractionProvider } from "@/components/feeds/behavior/context/FeedInteractionContext";
import { createFeedNavigationContract } from "@/features/feeds/routing/feedNavigationContract";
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

/**
 * Normalizes a section label into a valid route path.
 *
 * @param {string} section - Section label entered by the user or route.
 * @returns {string|null} Resolved path for the section or null.
 */
function normalizeSectionPath(section) {
  const normalized = String(section ?? "").trim();
  if (!normalized) return null;
  if (normalized.toLowerCase() === "perfil" || normalized.toLowerCase() === "profile") {
    return buildAuthenticatedProfileNavigationPath(readClientAuthUser());
  }
  return getPathForSection(normalized);
}

/**
 * Resolves the profile object from either a click event or a profile payload.
 *
 * @param {Event|Object|null} profileOrEvent - Click event or profile entity.
 * @param {Object|null} maybeProfile - Profile entity fallback.
 * @returns {Object|null} Resolved profile entity.
 */
function resolveProfileFromOpenArgs(profileOrEvent, maybeProfile) {
  const hasEventShape =
    profileOrEvent && typeof profileOrEvent === "object" && typeof profileOrEvent.stopPropagation === "function";

  if (hasEventShape) {
    profileOrEvent.stopPropagation();
    return maybeProfile ?? null;
  }

  return profileOrEvent ?? maybeProfile ?? null;
}

/**
 * NextRouteHostContent component.
 *
 * Provides application shell state and feed interaction contracts for
 * client-side routes under the Next route host.
 *
 * @param {Object} props - Component props.
 * @param {import("react").ReactNode} props.children - Child route content.
 * @returns {import("react").ReactElement} Wrapped route content.
 */
function NextRouteHostContent({ children }) {
  const pathname = usePathname() ?? "/";
  const searchParams = useSearchParams();
  const router = useRouter();
  const [pendingSearchQuery, setPendingSearchQuery] = useState(null);
  const [pendingSearchInput, setPendingSearchInput] = useState(null);
  const searchText = searchParams.toString();

  useEffect(() => {
    if (hasClientAuthSession()) return;
    const currentPath = `${pathname}${searchText ? `?${searchText}` : ""}`;
    router.replace(buildLoginPath(currentPath));
  }, [pathname, router, searchText]);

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
        if (!targetPath) return;
        router.push(targetPath);
      },
      onLogout: () => {
        logoutAuthenticatedSession().finally(() => {
          router.push(LOGIN_PATH);
        });
      },
      onRequestAddNews: () => {},
      onOpenProfile: (profileOrEvent, maybeProfile) => {
        const resolvedProfile = resolveProfileFromOpenArgs(profileOrEvent, maybeProfile);
        const currentPath = `${pathname}${searchText ? `?${searchText}` : ""}`;
        const targetProfilePath = buildProfileNavigationPath(resolvedProfile, {
          currentPath,
          fallbackPath: HOME_PATH,
        });
        if (!targetProfilePath) return;
        router.push(targetProfilePath);
      },
      onCloseProfile: () => {
        const returnPath = resolveSafeReturnPath(returnToParam, HOME_PATH);
        router.replace(returnPath);
      },
      isProfileNavActive:
        Boolean(authenticatedUserId) &&
        pathname.startsWith("/@") &&
        searchParams.get("userId") === authenticatedUserId,
      onOpenTrend: (trendId) => router.push(buildTrendPath(trendId)),
      onCloseTrend: () => router.push(EXPLORE_PATH),
      pendingSearchQuery,
      pendingSearchInput,
      onPendingSearchHandled: () => setPendingSearchQuery(null),
      onPendingSearchInputHandled: () => setPendingSearchInput(null),
      onExitExploreSearch: () => {},
      onPrefillExploreSearch: (query) => {
        const normalizedQuery = String(query ?? "").trim();
        setPendingSearchInput(normalizedQuery || null);
        router.push(EXPLORE_PATH);
      },
      onSubmitGlobalSearch: (query) => {
        const normalizedQuery = String(query ?? "").trim();
        setPendingSearchInput(null);
        setPendingSearchQuery(normalizedQuery || null);
        router.push(EXPLORE_PATH);
      },
    };
  }, [pathname, pendingSearchInput, pendingSearchQuery, router, searchParams]);

  const feedNavigationContract = useMemo(
    () =>
      createFeedNavigationContract({
        activeSection: appShellValue.activeSection,
        navigateToPath: (targetPath, navigateOptions = {}) => {
          if (!targetPath) return;
          const shouldReplace = Boolean(navigateOptions?.replace);
          if (shouldReplace) {
            router.replace(targetPath);
            return;
          }
          router.push(targetPath);
        },
      }),
    [appShellValue.activeSection, router]
  );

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

/**
 * NextRouteHost component.
 *
 * Wraps route children with a suspense boundary and the route host content.
 *
 * @param {Object} props - Component props.
 * @param {import("react").ReactNode} props.children - Route content.
 * @returns {import("react").ReactElement} Route host wrapper.
 */
export default function NextRouteHost({ children }) {
  return (
    <Suspense fallback={null}>
      <NextRouteHostContent>{children}</NextRouteHostContent>
    </Suspense>
  );
}
