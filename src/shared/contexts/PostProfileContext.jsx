import { createContext, useContext } from "react";

const PostProfileContext = createContext(null);

export function PostProfileProvider({ onOpenProfile = null, children }) {
  return (
    <PostProfileContext.Provider value={onOpenProfile}>
      {children}
    </PostProfileContext.Provider>
  );
}

export function usePostProfileAction() {
  return useContext(PostProfileContext);
}

export default PostProfileContext;
