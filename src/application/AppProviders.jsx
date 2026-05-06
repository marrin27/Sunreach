/**
 * @file App module: AppProviders.
 */
import { FeedbackProvider } from "@/contexts/FeedbackContext";
import { UserListsProvider } from "@/features/lists/contexts/UserListsContext";
import { MediaPlaybackProvider } from "@/contexts/MediaPlaybackContext";
import { AppStateProvider } from "@/contexts/AppStateContext";
import { I18nProvider } from "@/contexts/I18nContext";
import { UiStoreProvider } from "@/application/state/uiStore";
import { PageMemoryProvider } from "@/application/state/pageMemoryStore";
import FeedbackToastRenderer from "@/components/feedback/FeedbackToastRenderer";

// Provider levels
// - Global app providers: mounted here and maintain cross-screen state.
// - Screen providers: mounted in each internal interface (home, explore, etc.)
// - Feature providers: mounted in components that require specific fluidity.
/**
 * AppProviders component.
 *
 * Wraps the application with global providers for localization, app state,
 * list state, feedback, media playback, and page memory.
 *
 * @param {Object} props - Component props.
 * @param {import("react").ReactNode} props.children - Child components.
 * @returns {import("react").ReactElement} The provider tree.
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
