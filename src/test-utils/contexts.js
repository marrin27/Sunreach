import { FC, ReactNode } from "react";

import { AppShellProvider } from "@/application/appShell/context/AppShellContext";
import { FeedInteractionProvider } from "@/components/posts/behavior/context/FeedInteractionContext";
import { I18nProvider } from "@/i18n/I18nContext";
import { ViewStateScopeProvider } from "@/application/state/context/ViewStateScopeContext";

interface AppShellValue {
  onNavigateSection: jest.Mock;
  onLogout: jest.Mock;
  onRequestAddNews: jest.Mock;
  onOpenProfile: jest.Mock;
}

interface ProvidersProps {
  appShell?: AppShellValue;
  feedInteraction?: { openFeedDetail?: jest.Mock };
  viewStateScope?: Record<string, unknown>;
  children: ReactNode;
}

export function buildProviders({
  appShell = {
    onNavigateSection: jest.fn(),
    onLogout: jest.fn(),
    onRequestAddNews: jest.fn(),
    onOpenProfile: jest.fn(),
  },
  feedInteraction = {},
  viewStateScope = {},
  children,
}: ProvidersProps) {
  return function Wrapper({ children: innerChildren }: { children: ReactNode }) {
    return (
      <I18nProvider>
        <AppShellProvider value={appShell}>
          <FeedInteractionProvider openFeedDetail={feedInteraction.openFeedDetail}>
            <ViewStateScopeProvider value={viewStateScope}>
              {innerChildren}
            </ViewStateScopeProvider>
          </FeedInteractionProvider>
        </AppShellProvider>
      </I18nProvider>
    );
  };
}
