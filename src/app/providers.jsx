import { BrowserRouter } from "react-router-dom";
// Si usas React Query, Redux, ThemeProvider, etc., añádelos aquí.
import { FeedbackProvider } from "../shared/contexts/FeedbackContext";
import { UserListsProvider } from "../shared/contexts/UserListsContext";
import { ViewStateProvider } from "../shared/contexts/ViewStateContext";

export default function Providers({ children }) {
  return (
    <UserListsProvider>
      <FeedbackProvider>
        <ViewStateProvider>
          <BrowserRouter>{children}</BrowserRouter>
        </ViewStateProvider>
      </FeedbackProvider>
    </UserListsProvider>
  );
}
