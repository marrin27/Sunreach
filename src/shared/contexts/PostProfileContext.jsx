import { createContext, useContext } from "react";

const PostProfileContext = createContext(null);

export function PostProfileProvider({ onOpenProfile = null, children }) {
  const parentAction = useContext(PostProfileContext);
  const resolvedAction = onOpenProfile ?? parentAction ?? null;

  return (
    <PostProfileContext.Provider value={resolvedAction}>
      {children}
    </PostProfileContext.Provider>
  );
}

export function usePostProfileAction() {
  return useContext(PostProfileContext);
}

export default PostProfileContext;
