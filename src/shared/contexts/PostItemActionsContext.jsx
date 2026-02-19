import { createContext, useContext } from "react";

const PostItemActionsContext = createContext(null);

export function PostItemActionsProvider({ value, children }) {
  return (
    <PostItemActionsContext.Provider value={value}>
      {children}
    </PostItemActionsContext.Provider>
  );
}

export function usePostItemActionsContext() {
  return useContext(PostItemActionsContext);
}

export default PostItemActionsContext;
