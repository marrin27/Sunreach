/**
 * @file Persistent layout route for screens rendered inside the app shell.
 */
import { Suspense, useCallback, useMemo } from "react";
import { Outlet } from "react-router-dom";
import AppComposerProvider from "@/application/appShell/AppComposerProvider";
import BrowserRouteHost from "@/application/appShell/BrowserRouteHost";
import { useAppShell } from "@/application/appShell/context/AppShellContext";
import PostRouteService from "@/application/navigation/bridges/post/postRouteService";
import { useClientLocation } from "@/application/routing/clientNavigation";
import { useAuthenticatedUser } from "@/application/auth/useAuthenticatedUser";
import { NavigationSidebar } from "@/components/menus/NavigationSidebar";
import { createNews, createOpinion } from "@/features/posts/repositories/postCreateApi";
import { publishComposerDraft } from "@/features/posts/repositories/publishComposerDraft";
import { getCurrentUser } from "@/features/user/repositories/currentUser";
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
 *
 * The shell owns the composer used outside Home, allowing the sidebar action
 * to open it without changing the current route. Home retains its own composer
 * so it can append newly published items to its timeline.
 */
export default function AppShellLayout() {
  const authenticatedUser = useAuthenticatedUser();

  const handlePublish = useCallback(async (payload) => {
    const result = await publishComposerDraft(payload, {
      createNews,
      createOpinion,
      currentUser: getCurrentUser(),
      dispatchForumPublishedEvent: () => {
        window.dispatchEvent(new CustomEvent("forum-content-published"));
      },
    });

    return result?.createdItem ?? null;
  }, []);

  return (
    <AppComposerProvider currentUser={authenticatedUser ?? getCurrentUser()} onPublish={handlePublish}>
      <BrowserRouteHost>
        <AppShellFrame />
      </BrowserRouteHost>
    </AppComposerProvider>
  );
}
