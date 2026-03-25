import { createContext, useContext } from "react";

const ListDetailContext = createContext(null);

export function ListDetailProvider({ value, children }) {
  return (
    <ListDetailContext.Provider value={value}>
      {children}
    </ListDetailContext.Provider>
  );
}

export function useListDetailContext() {
  const context = useContext(ListDetailContext);

  if (!context) {
    throw new Error("useListDetailContext debe usarse dentro de ListDetailProvider");
  }

  return context;
}

export default ListDetailContext;
