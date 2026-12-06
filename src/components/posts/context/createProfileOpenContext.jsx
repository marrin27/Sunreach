import { createCascadingActionContext } from "./createCascadingActionContext";

/**
 * Factory for creating specialized profile opening contexts.
 * 
 * Generates a React context, provider component, and hook for handling profile interactions
 * within specific scopes (news, opinion, forums, history, etc.). Maintains a consistent
 * API across all profile-related contexts by delegating to createCascadingActionContext.
 * 
 * The factory implements a cascading pattern: specific scope handlers take priority over
 * parent handlers, with graceful fallback when no handler is provided.
 * 
 * @returns {Object} Context triplet containing:
 *   - ProfileOpenContext: React.Context - The context object
 *   - ProfileOpenProvider: React.ComponentType - Provider component for tree wrapping
 *   - useProfileOpenAction: React.Hook - Hook to access profile action from context
 * 
 * @example
 * // In a scope-specific module (e.g., news profile context):
 * const { ProfileOpenContext, ProfileOpenProvider, useProfileOpenAction } =
 *   createProfileOpenContext();
 * 
 * // In component tree:
 * <ProfileOpenProvider onOpenProfile={handleOpenProfile}>
 *   {children}
 * </ProfileOpenProvider>
 * 
 * // In consumer component:
 * function NewsProfile() {
 *   const { openProfile } = useProfileOpenAction();
 *   return (
 *     <button onClick={() => openProfile({ handle: '@username' })}>
 *       View Profile
 *     </button>
 *   );
 * }
 */
/**
 * Exported frontend helper for createProfileOpenContext.
 * @returns {*} Module-specific result.
 */
export function createProfileOpenContext() {
  const {
    ActionContext: ProfileOpenContext,
    ActionProvider: BaseProfileOpenProvider,
    useAction: useProfileOpenAction,
  } = createCascadingActionContext();

  function ProfileOpenProvider({ onOpenProfile = null, children }) {
    return (
      <BaseProfileOpenProvider action={onOpenProfile}>
        {children}
      </BaseProfileOpenProvider>
    );
  }

  return {
    ProfileOpenContext,
    ProfileOpenProvider,
    useProfileOpenAction,
  };
}

export default createProfileOpenContext;
