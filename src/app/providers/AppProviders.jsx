/**
 * @file Módulo de app: AppProviders.
 */
import { FeedbackProvider } from "../../contexts/FeedbackContext";
import { UserListsProvider } from "../../features/lists/contexts/UserListsContext";
import { MediaPlaybackProvider } from "../../contexts/MediaPlaybackContext";
import { AppStateProvider } from "../../contexts/AppStateContext";
import { I18nProvider } from "../../contexts/I18nContext";
import { UiStoreProvider } from "../next/state/uiStore";
import { PageMemoryProvider } from "../next/routing/state/pageMemoryStore";
import ComposerProvider from "../../components/composer/ComposerProvider";
import FeedbackToastRenderer from "../../components/feedback/FeedbackToastRenderer";

// Niveles de providers
// - Global app providers: se montan aquí y mantienen estado cross-screen.
// - Screen providers: se montan en cada interfaz interna (home, explore, etc.)
// - Feature providers: se montan en componentes que requieren fluidez específica.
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
