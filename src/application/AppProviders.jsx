import { useState } from "react";
import { useUiStore, UiStoreProvider } from "@/application/state/uiStore";
import { useBootstrapSession } from "@/application/auth/useBootstrapSession";
import AppBootSplash from "@/application/AppBootSplash";
import AppConnectionError from "@/application/AppConnectionError";
import { FeedbackProvider } from "@/components/feedback/contexts";
import { UserListsProvider } from "@/features/lists/contexts";
import { FeaturedSourcesProvider } from "@/features/user";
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
  const [isBackendUnreachable, setIsBackendUnreachable] = useState(false);
  const ready = useBootstrapSession({
    onSuccess: () => setIsAuthenticated(true),
    onUnreachable: () => setIsBackendUnreachable(true),
  });

  if (!ready) {
    return <AppBootSplash />;
  }

  if (isBackendUnreachable) {
    return <AppConnectionError onRetry={() => window.location.reload()} />;
  }

  return children;
}

/**
 * Composes the application-wide providers in dependency order.
 *
 * Locale and UI preferences initialize first, auth bootstrap gates protected
 * providers until startup completes, and media, feedback, list, source, and
 * page-memory state become available to descendant routes.
 *
 * @param {Object} props Provider props.
 * @param {import("react").ReactNode} props.children Application route tree.
 * @returns {import("react").ReactElement} Fully composed provider tree.
 */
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