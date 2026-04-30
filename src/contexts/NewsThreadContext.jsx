import { createContext, useContext } from "react";

const NewsThreadContext = createContext(null);

export function NewsThreadProvider({ value, children }) {
  return (
    <NewsThreadContext.Provider value={value}>
      {children}
    </NewsThreadContext.Provider>
  );
}

export function useNewsThread(optional = true) {
  const context = useContext(NewsThreadContext);

  if (!context && !optional) {
    throw new Error("useNewsThread debe usarse dentro de NewsThreadProvider");
  }

  return context;
}

export default NewsThreadContext;
