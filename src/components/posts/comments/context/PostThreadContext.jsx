import { createContext, useContext } from "react";

const PostThreadContext = createContext(null);

/**
 * Provides thread-level data and actions to nested news/comment components.
 *
 * @param {object} props
 * @param {object|null} props.value Thread context value.
 * @param {import("react").ReactNode} props.children Provider subtree.
 * @returns {import("react").ReactElement} Thread context provider.
 */
export function PostThreadProvider({ value, children }) {
  return (
    <PostThreadContext.Provider value={value}>
      {children}
    </PostThreadContext.Provider>
  );
}

/**
 * Reads the nearest news thread context.
 *
 * @param {boolean} [optional=true] Whether missing provider should return null
 * instead of throwing.
 * @returns {object|null} Thread context value.
 */
export function usePostThread(optional = true) {
  const context = useContext(PostThreadContext);

  if (!context && !optional) {
    throw new Error("usePostThread must be used within PostThreadProvider");
  }

  return context;
}

export default PostThreadContext;
