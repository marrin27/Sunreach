// Si usas React Query, Redux, ThemeProvider, etc., añádelos aquí.
import { FeedbackProvider } from "../shared/contexts/FeedbackContext";
import { UserListsProvider } from "../shared/contexts/UserListsContext";
import { ViewStateProvider } from "../shared/contexts/ViewStateContext";
import { MediaPlaybackProvider } from "../shared/contexts/MediaPlaybackContext";

export default function Providers({ children }) {
  return (
    <UserListsProvider>
      <FeedbackProvider>
        <ViewStateProvider>
          <MediaPlaybackProvider>{children}</MediaPlaybackProvider>
        </ViewStateProvider>
      </FeedbackProvider>
    </UserListsProvider>
  );
}
