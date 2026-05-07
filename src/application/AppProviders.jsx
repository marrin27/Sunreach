/**
 * @file Defines the global provider stack mounted around every application route.
 */
import { FeedbackProvider } from "@/contexts/FeedbackContext";
import { UserListsProvider } from "@/features/lists/contexts/UserListsContext";
import { MediaPlaybackProvider } from "@/contexts/MediaPlaybackContext";
import { AppStateProvider } from "@/contexts/AppStateContext";
import { I18nProvider } from "@/contexts/I18nContext";
import { UiStoreProvider } from "@/application/state/uiStore";
import { PageMemoryProvider } from "@/application/state/pageMemoryStore";
import FeedbackToastRenderer from "@/components/feedback/FeedbackToastRenderer";

/**
 * Mounts the providers whose state must survive route changes.
 *
 * This stack is intentionally limited to cross-screen concerns: localization,
 * authentication/UI state, user lists, feedback toasts, media playback, and page
 * memory. View-specific providers should stay inside their route or interface
 * so their state resets with the logical screen.
 *
 * @param {Object} props - Component props.
 * @param {import("react").ReactNode} props.children - Child components.
 * @returns {import("react").ReactElement} Global provider tree.
 */
export default function AppProviders({ children }) {
  return (
    <I18nProvider>
      <AppStateProvider>
        <UiStoreProvider>
          <UserListsProvider>
            <FeedbackProvider>
              <MediaPlaybackProvider>
                <PageMemoryProvider>
                  {children}
                  <FeedbackToastRenderer />
                </PageMemoryProvider>
              </MediaPlaybackProvider>
            </FeedbackProvider>
          </UserListsProvider>
        </UiStoreProvider>
      </AppStateProvider>
    </I18nProvider>
  );
}
