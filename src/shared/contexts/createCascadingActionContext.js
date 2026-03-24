import { createContext, useContext } from "react";

/**
 * Crea un contexto para callbacks en cascada donde cada provider puede
 * sobrescribir la acción o heredarla del provider padre.
 */
export function createCascadingActionContext() {
  const ActionContext = createContext(null);

  function ActionProvider({ action = null, children }) {
    const parentAction = useContext(ActionContext);
    const resolvedAction = action ?? parentAction ?? null;

    return (
      <ActionContext.Provider value={resolvedAction}>
        {children}
      </ActionContext.Provider>
    );
  }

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
