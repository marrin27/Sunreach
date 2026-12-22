import { useCallback, useEffect, useMemo, useState } from "react";
import { createContext, useContext } from "react";
import PostComposerModal from "@/components/modals/PostComposerModal";
import { useAuthenticatedUser } from "@/application/auth/useAuthenticatedUser";
import { useJoinedForums } from "@/features/forums";

const AppComposerContext = createContext(null);

/**
 * Owns global post-composer modal state and publishing callbacks.
 *
 * Shells and route adapters open the same composer instance instead of
 * mounting independent drafts, allowing preset posts, forum constraints, and
 * available audiences to be supplied dynamically.
 *
 * @param {Object} props Provider props.
 * @param {import("react").ReactNode} props.children Descendant components.
 * @param {Object|null} props.currentUser Authenticated user used by the composer.
 * @param {Function} props.onPublish Publish callback.
 * @returns {import("react").ReactElement} Composer context provider and modal.
 */
export function AppComposerProvider({ children, currentUser, onPublish }) {
  const [isComposerOpen, setIsComposerOpen] = useState(false);
  const [composerPreset, setComposerPreset] = useState(null);
  const [forumContext, setForumContext] = useState(null);
  const authenticatedUser = useAuthenticatedUser();
  const authenticatedUserId = String(authenticatedUser?.id ?? authenticatedUser?._id ?? "");
  // Audience options are the forums the user belongs to; fetched when the composer opens.
  const { forums: availableForums } = useJoinedForums({ enabled: isComposerOpen });

  // A different account must not inherit the previous draft context or audiences.
  useEffect(() => {
    setIsComposerOpen(false);
    setComposerPreset(null);
    setForumContext(null);
  }, [authenticatedUserId]);

  const openComposer = useCallback((preset = null) => {
    setComposerPreset(preset ?? null);
    setIsComposerOpen(true);
  }, []);

  const closeComposer = useCallback((options = {}) => {
    const { clearPreset = true } = options || {};
    setIsComposerOpen(false);
    if (clearPreset) setComposerPreset(null);
  }, []);

  const publishComposer = useCallback(async (payload) => {
    const result = await onPublish?.(payload);
    return result ?? null;
  }, [onPublish]);

  const value = useMemo(
    () => ({
      isComposerOpen,
      composerPreset,
      availableForums,
      forumContext,
      openComposer,
      closeComposer,
      publishComposer,
      setForumContext,
    }),
    [
      isComposerOpen,
      composerPreset,
      availableForums,
      forumContext,
      openComposer,
      closeComposer,
      publishComposer,
    ]
  );

  return (
    <AppComposerContext.Provider value={value}>
      {children}
      <PostComposerModal
        isOpen={isComposerOpen}
        onClose={closeComposer}
        onPublish={publishComposer}
        presetPost={composerPreset}
        currentUser={currentUser}
        forumContext={forumContext}
        availableForums={availableForums}
      />
    </AppComposerContext.Provider>
  );
}

/**
 * Reads the shared app composer state and actions.
 *
 * @returns {Object} Composer context value.
 * @throws {Error} When used outside `AppComposerProvider`.
 */
export function useAppComposer() {
  const ctx = useContext(AppComposerContext);
  if (!ctx) {
    throw new Error("useAppComposer must be used within AppComposerProvider");
  }
  return ctx;
}

export default AppComposerProvider;