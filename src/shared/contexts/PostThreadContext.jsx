import { createContext, useContext } from "react";

const PostThreadContext = createContext(null);

export function PostThreadProvider({ value, children }) {
  return (
    <PostThreadContext.Provider value={value}>
      {children}
    </PostThreadContext.Provider>
  );
}

export function usePostThread(optional = true) {
  const context = useContext(PostThreadContext);

  if (!context && !optional) {
    throw new Error("usePostThread debe usarse dentro de PostThreadProvider");
  }

  return context;
}

export default PostThreadContext;
