import { BrowserRouter } from "react-router-dom";
// Si usas React Query, Redux, ThemeProvider, etc., añádelos aquí.
import { UserListsProvider } from "../shared/contexts/UserListsContext";

export default function Providers({ children }) {
  return (
    <UserListsProvider>
      <BrowserRouter>{children}</BrowserRouter>
    </UserListsProvider>
  );
}
