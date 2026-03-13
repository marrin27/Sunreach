import { Outlet, useLocation } from "react-router-dom";
import { AppShellProvider } from "../../shared/contexts/AppShellContext";
import { PostInteractionProvider } from "../../shared/contexts/PostInteractionContext";
import { CURRENT_PROFILE_HANDLE, getProfileByHandle } from "../../shared/data/profiles";
import useComposer from "../features/composer/useComposer";
import { useUiStore } from "../state/uiStore";
import useNavigateTo from "../navigation/useNavigateTo";

function resolveEntity(payload = {}) {
  const entityType = payload.entityType ?? payload.type;
  const entity = payload.entity ?? {};
  const entityId = entity.id ?? payload.id;
  return { entityType, entityId, entity };
}

export default function AppLayout() {
  const location = useLocation();
  const { setIsAuthenticated } = useUiStore();
  const { openComposer } = useComposer();
  const { navigate, goToSection, goToProfile, openEntity } = useNavigateTo();

  const activeSection = (() => {
    const pathname = location.pathname;
    if (pathname.startsWith("/home")) return "Inicio";
    if (pathname.startsWith("/explore")) return "Explorar";
    if (pathname.startsWith("/forums")) return "Foros";
    if (pathname.startsWith("/following")) return "Siguiendo";
    if (pathname.startsWith("/history")) return "Historial";
    if (pathname.startsWith("/notifications")) return "Notificaciones";
    if (pathname.startsWith("/lists")) return "Listas";
    if (pathname.startsWith("/@")) return "Perfil";
    return "";
  })();

  const appShellValue = {
    activeSection,
    onNavigateSection: (section) => {
      if (section === "profile" || section === "Perfil") {
        goToProfile(CURRENT_PROFILE_HANDLE);
        return;
      }
      goToSection(section);
    },
    onLogout: () => {
      localStorage.removeItem("token");
      setIsAuthenticated(false);
      navigate("/login", { replace: true });
    },
    onRequestAddNews: (options = {}) => openComposer(options),
    onOpenProfile: (profile) => {
      const resolved = profile?.handle ? profile : getProfileByHandle(profile?.handle, profile);
      if (resolved?.handle) goToProfile(resolved.handle);
    },
    onCloseProfile: () => navigate(-1),
    isProfileNavActive: activeSection === "Perfil",
    onOpenTrend: (trendId) => navigate(`/explore/trend/${trendId}`),
    onCloseTrend: () => navigate("/explore"),
    pendingSearchQuery: null,
    pendingSearchInput: null,
    onPendingSearchHandled: () => {},
    onPendingSearchInputHandled: () => {},
    onExitExploreSearch: () => {},
    onPrefillExploreSearch: (query) => {
      const value = encodeURIComponent(query ?? "");
      navigate(value ? `/explore?q=${value}` : "/explore");
    },
    onSubmitGlobalSearch: (query) => {
      const value = encodeURIComponent(query ?? "");
      navigate(value ? `/explore?q=${value}` : "/explore");
    },
  };

  return (
    <AppShellProvider value={appShellValue}>
      <PostInteractionProvider
        openFeedDetail={(payload = {}) => {
          const { entityType, entityId, entity } = resolveEntity(payload);
          if (!entityType || !entityId) return;

          const inferredRouteContext =
            entityType === "news" || entityType === "opinion"
              ? payload.options?.routeContext ??
                (entity?.handle
                  ? { handle: String(entity.handle).replace(/^@+/, "") }
                  : null)
              : payload.options?.routeContext ?? null;

          openEntity({
            type: entityType,
            id: String(entityId),
            origin: payload.options?.origin ?? null,
            routeContext: inferredRouteContext,
            mediaId: payload.options?.mediaId ?? null,
            mediaType: payload.options?.mediaType ?? "photo",
            entitySnapshot: entity ?? null,
          });
        }}
      >
        <Outlet />
      </PostInteractionProvider>
    </AppShellProvider>
  );
}
