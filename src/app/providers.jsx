import { FeedbackProvider } from "../shared/contexts/FeedbackContext";
import { UserListsProvider } from "../shared/contexts/UserListsContext";
import { MediaPlaybackProvider } from "../shared/contexts/MediaPlaybackContext";
import { UiStoreProvider } from "./state/uiStore";
import { PageMemoryProvider } from "./state/pageMemoryStore";
import ComposerProvider from "./features/composer/ComposerProvider";

export default function Providers({ children }) {
  return (
    <UiStoreProvider>
      <UserListsProvider>
        <FeedbackProvider>
          <MediaPlaybackProvider>
            <PageMemoryProvider>
              <ComposerProvider>{children}</ComposerProvider>
            </PageMemoryProvider>
          </MediaPlaybackProvider>
        </FeedbackProvider>
      </UserListsProvider>
    </UiStoreProvider>
  );
}
