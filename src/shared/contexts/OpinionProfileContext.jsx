import { createContext, useContext } from "react";

const OpinionProfileContext = createContext(null);

export function OpinionProfileProvider({ onOpenProfile = null, children }) {
  const parentAction = useContext(OpinionProfileContext);
  const resolvedAction = onOpenProfile ?? parentAction ?? null;

  return (
    <OpinionProfileContext.Provider value={resolvedAction}>
      {children}
    </OpinionProfileContext.Provider>
  );
}

export function useOpinionProfileAction() {
  return useContext(OpinionProfileContext);
}

export default OpinionProfileContext;
