import { createContext, useContext } from "react";

const ForumProfileContext = createContext(null);

export function ForumProfileProvider({ onOpenProfile = null, children }) {
  const parentAction = useContext(ForumProfileContext);
  const resolvedAction = onOpenProfile ?? parentAction ?? null;

  return (
    <ForumProfileContext.Provider value={resolvedAction}>
      {children}
    </ForumProfileContext.Provider>
  );
}

export function useForumProfileAction() {
  return useContext(ForumProfileContext);
}

export default ForumProfileContext;
