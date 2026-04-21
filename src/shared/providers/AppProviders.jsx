"use client";

import { FeedbackProvider } from "../contexts/FeedbackContext";
import { UserListsProvider } from "../contexts/UserListsContext";
import { MediaPlaybackProvider } from "../contexts/MediaPlaybackContext";
import { AppStateProvider } from "../contexts/AppStateContext";
import { I18nProvider } from "../contexts/I18nContext";
import { UiStoreProvider } from "../contexts/UiStoreContext";
import { PageMemoryProvider } from "../navigation/state/pageMemoryStore";
import ComposerProvider from "../contexts/ComposerContext";

export default function AppProviders({ children }) {
  return (
    <I18nProvider>
      <AppStateProvider>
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
      </AppStateProvider>
    </I18nProvider>
  );
}
