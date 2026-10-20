import { useMemo } from "react";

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
