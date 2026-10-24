import useResolvedProfileNavigation from "@/hooks/useResolvedProfileNavigation";
import useViewNavigationActions from "@/hooks/useViewNavigationActions";

/**
 * Builds navigation handlers for the Notifications interface.
 *
 * User openings are resolved through the user repository before leaving
 * the page, ensuring notifications never navigate with stale or invented user
 * payloads. The current notification snapshot is remembered before any
 * cross-view navigation.
 *
 * @param {Object} options - Navigation dependencies.
 * @param {Function} options.rememberSnapshot - Persists current view state.
 * @param {import("react").MutableRefObject<boolean>} options.didRememberRef - Shared remember guard.
 * @param {Function} options.onNavigateSection - Global section navigation callback.
 * @param {Function} options.onRequestAddPost - Global add-news callback.
 * @param {Function} options.onLogout - Logout callback.
 * @param {Function} options.onSubmitGlobalSearch - Global search callback.
 * @param {Function} options.onOpenProfile - Profile navigation callback.
 * @returns {Object} Navigation handlers consumed by Notifications UI parts.
 */
export default function useNotificationsNavigation({
  rememberSnapshot,
  didRememberRef,
  onNavigateSection,
  onRequestAddPost,
  onLogout,
  onSubmitGlobalSearch,
  onOpenProfile,
}) {
  const {
    handleNavigate,
    handleAddPost,
    handleLogout,
    handleAsideSearchSubmit,
    markRemembered,
  } = useViewNavigationActions({
    rememberState: rememberSnapshot,
    didRememberRef,
    onNavigateSection,
    onRequestAddPost,
    onLogout,
    onSubmitGlobalSearch,
    originView: "notifications",
    originSection: "Notifications",
  });

  const handleOpenProfile = useResolvedProfileNavigation({
    onOpenProfile,
    rememberState: rememberSnapshot,
    originView: "notifications",
    originSection: "Notifications",
    markRememberedRef: didRememberRef,
    onBeforeNavigate: markRemembered,
    transform: (_profile, resolvedUser) => {
      const r = resolvedUser ?? _profile;
      return {
        id: r.handle ?? r.id ?? r.displayName,
        displayName: r.displayName,
        handle: r.handle,
      };
    },
    extra: (_profile, resolvedUser) => ({
      originUserHandle: (resolvedUser ?? _profile)?.handle,
    }),
  });

  return {
    handleNavigate,
    handleAddPost,
    handleLogout,
    handleAsideSearchSubmit,
    handleOpenProfile,
  };
}
