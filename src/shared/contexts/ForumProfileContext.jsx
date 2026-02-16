import { createContext, useContext } from "react";

const ForumProfileContext = createContext(null);

export function ForumProfileProvider({ onOpenProfile = null, children }) {
  return (
    <ForumProfileContext.Provider value={onOpenProfile}>
      {children}
    </ForumProfileContext.Provider>
  );
}

export function useForumProfileAction() {
  return useContext(ForumProfileContext);
}

export default ForumProfileContext;
