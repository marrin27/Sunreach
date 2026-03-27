import { createContext, useContext } from "react";

const ForumDetailContext = createContext(null);

export function ForumDetailProvider({ value, children }) {
  return (
    <ForumDetailContext.Provider value={value}>
      {children}
    </ForumDetailContext.Provider>
  );
}

export function useForumDetailContext() {
  const context = useContext(ForumDetailContext);

  if (!context) {
    throw new Error("useForumDetailContext debe usarse dentro de ForumDetailProvider");
  }

  return context;
}

export default ForumDetailContext;
