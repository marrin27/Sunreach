import { useCallback } from "react";
import useResolvedProfileNavigation from "@/hooks/useResolvedProfileNavigation";
import useViewNavigationActions from "@/hooks/useViewNavigationActions";

/**
 * Creates navigation callbacks for the Lists interface.
 *
 * Profile navigation resolves handles through the profile repository before
 * leaving Lists. That preserves the backend identity contract and stores the
 * active list id in the route snapshot so the user can return to the same
 * detail context.
 *
 * @param {object} params
 * @param {(payload?: object) => object} params.rememberSnapshot Persists and
 * returns the current Lists view snapshot.
 * @param {{ current: boolean }} params.didRememberRef Tracks whether the current
 * transition already stored a snapshot.
 * @param {Function} params.onNavigateSection App-level section navigation
 * callback.
 * @param {Function} params.onRequestAddPost App-level composer request
 * callback.
 * @param {Function} params.onLogout App-level logout callback.
 * @param {Function} params.onOpenProfile App-level profile navigation callback.
 * @param {object|null} params.activeList Current list detail, if any.
 * @returns {object} Stable navigation handlers for sidebar, composer, logout,
 * and profile opens.
 */
export default function useListsNavigation({
  rememberSnapshot,
  didRememberRef,
  onNavigateSection,
  onRequestAddPost,
  onLogout,
  onOpenProfile,
  activeList,
}) {
  const { handleNavigate, handleAddPost, handleLogout } = useViewNavigationActions({
    rememberState: rememberSnapshot,
    didRememberRef,
    onNavigateSection,
    onRequestAddPost,
    onLogout,
    originView: "lists",
    originSection: "Lists",
  });

  const transformProfile = useCallback((_profile, resolvedUser) => {
    const r = resolvedUser ?? _profile;
    return {
      id: r.id ?? r.handle ?? _profile.id,
      displayName: r.displayName,
      handle: r.handle,
    };
  }, []);
  const extraProfileState = useCallback(
    () => ({ activeListId: activeList?.id ?? null }),
    [activeList?.id]
  );

  const handleOpenProfile = useResolvedProfileNavigation({
    onOpenProfile,
    rememberState: rememberSnapshot,
    originView: "lists",
    originSection: "Lists",
    markRememberedRef: didRememberRef,
    transform: transformProfile,
    extra: extraProfileState,
  });

  return {
    handleNavigate,
    handleAddPost,
    handleLogout,
    handleOpenProfile,
  };
}
