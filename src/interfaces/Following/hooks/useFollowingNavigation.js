import useResolvedProfileNavigation from "@/hooks/useResolvedProfileNavigation";
import useViewNavigationActions from "@/hooks/useViewNavigationActions";

/**
 * Creates navigation callbacks for the Following interface.
 *
 * Profile opens are resolved through the profile repository before navigation so
 * the destination receives canonical profile identity data.
 *
 * @param {object} params
 * @param {Function} params.rememberFollowingState Following view snapshot
 * callback.
 * @param {{ current: boolean }} params.didRememberRef Snapshot guard ref.
 * @param {Function} params.onNavigateSection App-level section navigation.
 * @param {Function} params.onRequestAddPost App-level composer request.
 * @param {Function} params.onLogout App-level logout callback.
 * @param {Function} params.onSubmitGlobalSearch Global search callback.
 * @param {Function} params.onOpenProfile App-level profile navigation.
 * @returns {object} Navigation handlers for the page, aside, and profiles.
 */
export default function useFollowingNavigation({
  rememberFollowingState,
  didRememberRef,
  onNavigateSection,
  onRequestAddPost,
  onLogout,
  onSubmitGlobalSearch,
  onOpenProfile,
}) {
  const { handleNavigate, handleAddPost, handleLogout, handleAsideSearchSubmit } =
    useViewNavigationActions({
      rememberState: rememberFollowingState,
      didRememberRef,
      onNavigateSection,
      onRequestAddPost,
      onLogout,
      onSubmitGlobalSearch,
      originView: "following",
      originSection: "Following",
    });

  const handleOpenProfile = useResolvedProfileNavigation({
    onOpenProfile,
    rememberState: rememberFollowingState,
    originView: "following",
    originSection: "Following",
    markRememberedRef: didRememberRef,
    transform: (_item, resolvedUser) => {
      const r = resolvedUser ?? _item;
      return {
        id: r.id ?? r.handle ?? _item.id,
        displayName: r.displayName,
        handle: r.handle,
      };
    },
  });

  return {
    handleNavigate,
    handleAddPost,
    handleLogout,
    handleAsideSearchSubmit,
    handleOpenProfile,
  };
}
