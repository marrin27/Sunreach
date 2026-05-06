import { createContext, useContext } from "react";

/**
 * Creates a cascading action context.
 *
 * Nested providers can override the action for a subtree or inherit the nearest
 * parent action. This is useful for profile/detail handlers that need local
 * ownership without prop drilling through intermediate components.
 *
 * @returns {Object} Context, provider, and hook for the cascading action.
 */
export function createCascadingActionContext() {
  const ActionContext = createContext(null);

  /**
   * Provides an action override or inherits the parent action.
   *
   * @param {Object} props - Provider props.
   * @param {Function|null} [props.action=null] - Optional action override.
   * @param {React.ReactNode} props.children - Provider children.
   * @returns {JSX.Element} Cascading action provider.
   */
  function ActionProvider({ action = null, children }) {
    const parentAction = useContext(ActionContext);
    const resolvedAction = action ?? parentAction ?? null;

    return (
      <ActionContext.Provider value={resolvedAction}>
        {children}
      </ActionContext.Provider>
    );
  }

  /**
   * Reads the nearest cascading action.
   *
   * @returns {Function|null} Resolved action or null.
   */
  function useAction() {
    return useContext(ActionContext);
  }

  return {
    ActionContext,
    ActionProvider,
    useAction,
  };
}

export default createCascadingActionContext;
