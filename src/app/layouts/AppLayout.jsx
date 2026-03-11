import { Outlet } from "react-router-dom";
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
  const { setIsAuthenticated } = useUiStore();
  const { openComposer } = useComposer();
  const { navigate, goToSection, goToProfile, openEntity } = useNavigateTo();

  const appShellValue = {
    activeSection: "",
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
    isProfileNavActive: true,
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
          const { entityType, entityId } = resolveEntity(payload);
          if (!entityType || !entityId) return;
          openEntity({ type: entityType, id: String(entityId), origin: payload.options?.origin ?? null });
        }}
      >
        <Outlet />
      </PostInteractionProvider>
    </AppShellProvider>
  );
}
