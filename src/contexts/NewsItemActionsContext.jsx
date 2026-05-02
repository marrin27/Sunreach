import { createContext, useContext } from "react";

const NewsItemActionsContext = createContext(null);

export function NewsItemActionsProvider({ value, children }) {
  return (
    <NewsItemActionsContext.Provider value={value}>
      {children}
    </NewsItemActionsContext.Provider>
  );
}

export function useNewsItemActionsContext() {
  return useContext(NewsItemActionsContext);
}

export default NewsItemActionsContext;
