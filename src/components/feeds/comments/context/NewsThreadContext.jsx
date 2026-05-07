import { createContext, useContext } from "react";

const NewsThreadContext = createContext(null);

/**
 * Provides thread-level data and actions to nested news/comment components.
 *
 * @param {object} props
 * @param {object|null} props.value Thread context value.
 * @param {import("react").ReactNode} props.children Provider subtree.
 * @returns {import("react").ReactElement} Thread context provider.
 */
export function NewsThreadProvider({ value, children }) {
  return (
    <NewsThreadContext.Provider value={value}>
      {children}
    </NewsThreadContext.Provider>
  );
}

/**
 * Reads the nearest news thread context.
 *
 * @param {boolean} [optional=true] Whether missing provider should return null
 * instead of throwing.
 * @returns {object|null} Thread context value.
 */
export function useNewsThread(optional = true) {
  const context = useContext(NewsThreadContext);

  if (!context && !optional) {
    throw new Error("useNewsThread must be used within NewsThreadProvider");
  }

  return context;
}

export default NewsThreadContext;
