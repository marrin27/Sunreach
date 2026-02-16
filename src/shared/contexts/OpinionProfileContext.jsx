import { createContext, useContext } from "react";

const OpinionProfileContext = createContext(null);

export function OpinionProfileProvider({ onOpenProfile = null, children }) {
  return (
    <OpinionProfileContext.Provider value={onOpenProfile}>
      {children}
    </OpinionProfileContext.Provider>
  );
}

export function useOpinionProfileAction() {
  return useContext(OpinionProfileContext);
}

export default OpinionProfileContext;
