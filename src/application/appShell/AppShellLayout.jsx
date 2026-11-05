/**
 * @file Persistent layout route for screens rendered inside the app shell.
 */
import { Suspense, useMemo } from "react";
import { Outlet } from "react-router-dom";
import BrowserRouteHost from "@/application/appShell/BrowserRouteHost";
import { useAppShell } from "@/application/appShell/context/AppShellContext";
import PostRouteService from "@/application/navigation/bridges/post/postRouteService";
import { useClientLocation } from "@/application/routing/clientNavigation";
import { NavigationSidebar } from "@/components/menus/NavigationSidebar";
import { useSidebarActionsValue } from "@/hooks/useSidebarActionsValue";
import { AppThreeColumnShellFrame } from "@/layout/AppThreeColumnScreen";

const SHELL_SIDEBAR = <NavigationSidebar />;

function AppShellFrame() {
  const location = useClientLocation();
  const { onNavigateSection, onLogout, onRequestAddPost } = useAppShell();
  const fallbackSidebarActions = useSidebarActionsValue({
    onNavigate: onNavigateSection,
    onAddPost: onRequestAddPost,
    onLogout,
  });
  const isMediaRoute = useMemo(
    () => Boolean(PostRouteService.parseDetailPath(location.pathname ?? "")?.params?.mediaId),
    [location.pathname]
  );

  return (
    <AppThreeColumnShellFrame
      sidebar={SHELL_SIDEBAR}
      fallbackSidebarActions={fallbackSidebarActions}
      isHidden={isMediaRoute}
    >
      <Suspense fallback={null}>
        <Outlet />
      </Suspense>
    </AppThreeColumnShellFrame>
  );
}

/**
 * Mounts the app-shell host and shared frame once across all shelled routes.
 */
export default function AppShellLayout() {
  return (
    <BrowserRouteHost>
      <AppShellFrame />
    </BrowserRouteHost>
  );
}
