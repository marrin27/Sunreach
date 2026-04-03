/**
 * @file Módulo de app: AppProviders.
 */
import { FeedbackProvider } from "../shared/contexts/FeedbackContext";
import { UserListsProvider } from "../shared/contexts/UserListsContext";
import { MediaPlaybackProvider } from "../shared/contexts/MediaPlaybackContext";
import { AppStateProvider } from "../shared/contexts/AppStateContext";
import { I18nProvider } from "../shared/contexts/I18nContext";
import { AppearanceProvider } from "../shared/contexts/AppearanceContext";
import { UiStoreProvider } from "./state/uiStore";
import { PageMemoryProvider } from "./state/pageMemoryStore";
import ComposerProvider from "./features/composer/ComposerProvider";

// Niveles de providers
// - Global app providers: se montan aquí y mantienen estado cross-screen.
// - Screen providers: se montan en cada interfaz interna (home, explore, etc.)
// - Feature providers: se montan en componentes que requieren fluidez específica.
export default function AppProviders({ children }) {
  return (
    <I18nProvider>
      <AppearanceProvider>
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
      </AppearanceProvider>
    </I18nProvider>
  );
}
