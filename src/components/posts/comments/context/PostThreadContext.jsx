import { createContext, useContext } from "react";

const FeedThreadContext = createContext(null);

/**
 * Provides thread-level data and actions to nested news/comment components.
 *
 * @param {object} props
 * @param {object|null} props.value Thread context value.
 * @param {import("react").ReactNode} props.children Provider subtree.
 * @returns {import("react").ReactElement} Thread context provider.
 */
export function FeedThreadProvider({ value, children }) {
  return (
    <FeedThreadContext.Provider value={value}>
      {children}
    </FeedThreadContext.Provider>
  );
}

/**
 * Reads the nearest news thread context.
 *
 * @param {boolean} [optional=true] Whether missing provider should return null
 * instead of throwing.
 * @returns {object|null} Thread context value.
 */
export function useFeedThread(optional = true) {
  const context = useContext(FeedThreadContext);

  if (!context && !optional) {
    throw new Error("usePostThread must be used within PostThreadProvider");
  }

  return context;
}

export default FeedThreadContext;
