import { createMockAppShell } from "./mocks";
import { AppShellProvider } from "@/application/appShell/context/AppShellContext";
import { PostInteractionProvider } from "@/components/posts/behavior/contexts/PostInteractionContext";
import { I18nProvider } from "@/i18n/I18nContext";
import { ViewStateScopeProvider } from "@/application/state/context/ViewStateScopeContext";

/**
 * Exported frontend helper for buildProviders.
 * @returns {*} Module-specific result.
 */
export function buildProviders({
  appShell = createMockAppShell(),
  postInteraction = {},
  viewStateScope = {},
}) {
  return function Wrapper({ children: innerChildren }) {
    return (
      <I18nProvider>
        <AppShellProvider value={appShell}>
          <PostInteractionProvider openPostDetail={postInteraction.openPostDetail}>
            <ViewStateScopeProvider value={viewStateScope}>
              {innerChildren}
            </ViewStateScopeProvider>
          </PostInteractionProvider>
        </AppShellProvider>
      </I18nProvider>
    );
  };
}
