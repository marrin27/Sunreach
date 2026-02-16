import { createContext, useContext } from "react";

const AddNewsToListContext = createContext(null);

export function AddNewsToListProvider({ value, children }) {
  return (
    <AddNewsToListContext.Provider value={value}>
      {children}
    </AddNewsToListContext.Provider>
  );
}

export function useAddNewsToListContext() {
  const context = useContext(AddNewsToListContext);

  if (!context) {
    throw new Error("useAddNewsToListContext debe usarse dentro de AddNewsToListProvider");
  }

  return context;
}

export default AddNewsToListContext;
