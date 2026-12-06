import { useMemo } from "react";

/**
 * Exported React hook that provides the current module state or behavior.
 * @returns {Object} Hook state, derived values, and actions where applicable.
 */
export function useSidebarActionsValue(handlers) {
  const onNavigate = handlers?.onNavigate;
  const onAddPost = handlers?.onAddPost;
  const onLogout = handlers?.onLogout;
  const onOpenProfile = handlers?.onOpenProfile;
  const onSubmitGlobalSearch = handlers?.onSubmitGlobalSearch;
  const onRequestAddPost = handlers?.onRequestAddPost;

  return useMemo(
    () => ({
      onNavigate,
      onAddPost,
      onLogout,
      onOpenProfile,
      onSubmitGlobalSearch,
      onRequestAddPost,
    }),
    [onNavigate, onAddPost, onLogout, onOpenProfile, onSubmitGlobalSearch, onRequestAddPost]
  );
}

export default useSidebarActionsValue;
