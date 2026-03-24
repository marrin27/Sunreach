import { createCascadingActionContext } from "./createCascadingActionContext";

/**
 * Factory declarativa para contextos de apertura de perfil.
 * Mantiene una API consistente en distintos scopes (post, opinion, forum, etc.).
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
