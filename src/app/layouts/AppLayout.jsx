/**
 * @file Layout de aplicación para AppLayout.
 */
import { Outlet, useLocation } from "react-router-dom";
import { useMemo, useState } from "react";
import { AppShellProvider } from "../../shared/contexts/AppShellContext";
import { FeedInteractionProvider } from "../../shared/contexts/FeedInteractionContext";
import { CURRENT_PROFILE_HANDLE } from "../../shared/domain/profiles";
import { getProfileByHandle } from "../../shared/repositories/profile/selectors";
import { getForosByMemberHandle } from "../../shared/repositories/forum";
import { CURRENT_USER } from "../../interfaces/Home/feature-data";
import { useComposerContext } from "../features/composer/ComposerProvider";
import { useUiStore } from "../state/uiStore";
import useNavigateTo from "../routes/useNavigateTo";
import { buildSearchResultsPath } from "../routes/viewRouteHelpers";
import { resolveNavigationSectionLabelFromPath } from "../routes/navigationRegistry";
import { readNavigationContext } from "../../shared/navigation/nextNavigationContract";

function logAppLayoutFeedDebug(step, payload) {
  if (process.env.NODE_ENV === "production") return;
  console.log("[viewport-debug][app-layout] " + step, payload);
}

function isMediaPath(path = "") {
  return path.includes("/video/") || path.includes("/photo/");
}

function resolveEntity(payload = {}) {
  const entityType = payload.entityType ?? payload.type;
  const entity = payload.entity ?? {};
  const entityId = entity.id ?? payload.id;
  return { entityType, entityId, entity };
}

export default function AppLayout() {
  const location = useLocation();
  const { setIsAuthenticated } = useUiStore();
  const navigationContext = useMemo(
    () => readNavigationContext({ search: location.search ?? "", state: location.state ?? null }),
    [location.search, location.state]
  );
  const { openComposer } = useComposerContext();
  const { navigate, goToSection, goToProfile, openEntity } = useNavigateTo();
  const [pendingSearchQuery, setPendingSearchQuery] = useState(null);
  const [pendingSearchInput, setPendingSearchInput] = useState(null);

  const activeSection = (() => {
    const pathname = location.pathname;
    if (pathname.startsWith("/@")) {
      if (location.state?.profileEntryPoint === "sidebar-menu") {
        return "Perfil";
      }

      return location.state?.sidebarSection
        ?? resolveNavigationSectionLabelFromPath(navigationContext.nonMediaReturnTo ?? navigationContext.returnTo ?? "")
        ?? "";
    }

    return resolveNavigationSectionLabelFromPath(pathname);
  })();

  const appShellValue = {
    activeSection,
    onNavigateSection: (section) => {
      if (section === "profile" || section === "Perfil") {
        const currentPath = `${location.pathname}${location.search ?? ""}`;
        goToProfile(CURRENT_PROFILE_HANDLE, {
          state: {
            returnTo: currentPath,
            nonMediaReturnTo: currentPath,
            profileEntryPoint: "sidebar-menu",
            sidebarSection: activeSection || resolveNavigationSectionLabelFromPath(currentPath) || "Inicio",
          },
        });
        return;
      }
      goToSection(section);
    },
    onLogout: () => {
      localStorage.removeItem("token");
      setIsAuthenticated(false);
      navigate("/login", { replace: true });
    },
    onRequestAddNews: (options = {}) => openComposer({
      ...options,
      availableForums: getForosByMemberHandle(CURRENT_USER.handle).map((forum) => ({
        id: forum.id,
        title: forum.title,
        bannerUrl: forum.bannerUrl ?? null,
        bannerAlt: forum.bannerAlt ?? forum.title,
      })),
    }),
    onOpenProfile: (profile) => {
      const resolved = profile?.handle ? profile : getProfileByHandle(profile?.handle, profile);
      if (!resolved?.handle) return;

      const currentPath = `${location.pathname}${location.search ?? ""}`;
      const fallbackReturnPath = navigationContext.nonMediaReturnTo ?? navigationContext.returnTo ?? "/home";
      const nonMediaReturnTo = isMediaPath(currentPath) ? fallbackReturnPath : currentPath;

      goToProfile(resolved.handle, {
        state: {
          returnTo: currentPath,
          nonMediaReturnTo,
          sidebarSection: activeSection || resolveNavigationSectionLabelFromPath(nonMediaReturnTo) || "",
        },
      });
    },
    onCloseProfile: () => {
      const rememberedPath = navigationContext.nonMediaReturnTo ?? navigationContext.returnTo ?? null;

      if (rememberedPath) {
        navigate(rememberedPath, { replace: true });
        return;
      }

      navigate(-1);
    },
    isProfileNavActive: location.pathname.startsWith("/@") && location.state?.profileEntryPoint === "sidebar-menu",
    onOpenTrend: (trendId) => navigate(`/explore/trend/${trendId}`),
    onCloseTrend: () => navigate("/explore"),
    pendingSearchQuery,
    pendingSearchInput,
    onPendingSearchHandled: () => setPendingSearchQuery(null),
    onPendingSearchInputHandled: () => setPendingSearchInput(null),
    onExitExploreSearch: () => {},
    onPrefillExploreSearch: (query) => {
      const normalizedQuery = String(query ?? "").trim();
      setPendingSearchInput(normalizedQuery || null);
      navigate("/explore");
    },
    onSubmitGlobalSearch: (query, options = {}) => {
      const normalizedQuery = String(query ?? "").trim();
      setPendingSearchInput(null);
      setPendingSearchQuery(normalizedQuery || null);
      navigate(
        normalizedQuery
          ? buildSearchResultsPath(normalizedQuery, {
              queryParams: {
                source: options?.originView ?? activeSection?.toLowerCase?.() ?? "app",
              },
            })
          : "/explore"
      );
    },
  };

  return (
    <AppShellProvider value={appShellValue}>
      <FeedInteractionProvider
        openFeedDetail={(payload = {}) => {
          const { entityType, entityId, entity } = resolveEntity(payload);

          logAppLayoutFeedDebug("openFeedDetail:input", {
            payload,
            entityType,
            entityId,
            hasEntity: Boolean(entity),
          });

          if (!entityType || !entityId) return;
          openEntity({
            type: entityType,
            id: String(entityId),
            entity: payload.entity ?? null,
            origin: payload.options?.origin ?? null,
            routeContext: payload.options?.routeContext ?? null,
            mediaId: payload.options?.mediaId ?? null,
            mediaType: payload.options?.mediaType ?? "photo",
          });
        }}
      >
        <Outlet />
      </FeedInteractionProvider>
    </AppShellProvider>
  );
}
