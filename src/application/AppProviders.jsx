import { useUiStore, UiStoreProvider } from "@/application/state/uiStore";
import { useBootstrapSession } from "@/application/auth/useBootstrapSession";
import AppBootSplash from "@/application/AppBootSplash";
import { FeedbackProvider } from "@/components/feedback/context/FeedbackContext";
import { UserListsProvider } from "@/features/lists/contexts";
import { FeaturedSourcesProvider } from "@/features/lists/contexts/FeaturedSourcesContext";
import { MediaPlaybackProvider } from "@/components/posts/media/context/MediaPlaybackContext";
import { I18nProvider } from "@/i18n/I18nContext";
import { PageMemoryProvider } from "@/application/state/pageMemoryStore";
import FeedbackToastRenderer from "@/components/feedback/FeedbackToastRenderer";

import("@/application/routes/HomeRoute");

/**
 * Blocks the mounting of authenticated providers until the silent startup 
 * has completed, to avoid firing requests without a token.
 */
function AuthBootstrapGate({ children }) {
  const { setIsAuthenticated } = useUiStore();
  const ready = useBootstrapSession({
    onSuccess: () => setIsAuthenticated(true),
  });

  if (!ready) {
    return <AppBootSplash />;
  }

  return children;
}

export default function AppProviders({ children }) {
  return (
    <I18nProvider>
      <UiStoreProvider>
        <AuthBootstrapGate>
          <UserListsProvider>
            <FeaturedSourcesProvider>
              <FeedbackProvider>
                <MediaPlaybackProvider>
                  <PageMemoryProvider>
                    {children}
                    <FeedbackToastRenderer />
                  </PageMemoryProvider>
                </MediaPlaybackProvider>
              </FeedbackProvider>
            </FeaturedSourcesProvider>
          </UserListsProvider>
        </AuthBootstrapGate>
      </UiStoreProvider>
    </I18nProvider>
  );
}