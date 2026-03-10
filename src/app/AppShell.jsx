import { Outlet } from "react-router-dom";
import HomePage from "../interfaces/Home";
import { AppShellProvider } from "../shared/contexts/AppShellContext";
import { PostInteractionProvider } from "../shared/contexts/PostInteractionContext";
import {
  ProfileNavigationProvider,
} from "../shared/contexts/ProfileNavigationContext";
import { ViewStateScopeProvider } from "../shared/contexts/ViewStateScopeContext";

export default function AppShell({
  appShellValue,
  profileNavigationValue,
  interactionHandlers,
  shouldRenderComposerHost,
  resolvedActiveSection,
  homeScopeValue,
  composerController,
}) {
  return (
    <ProfileNavigationProvider value={profileNavigationValue}>
      <AppShellProvider value={appShellValue}>
        <PostInteractionProvider
          openFeedDetail={interactionHandlers.openFeedDetail}
          openFeedMedia={interactionHandlers.openFeedMedia}
          closeFeedSelection={interactionHandlers.closeFeedSelection}
          closeFeedDetail={interactionHandlers.closeFeedDetail}
          closeFeedMedia={interactionHandlers.closeFeedMedia}
          openPostDetail={interactionHandlers.openPostDetail}
          openOpinionDetail={interactionHandlers.openOpinionDetail}
        >
          <>
            <Outlet />
            {shouldRenderComposerHost && resolvedActiveSection !== "Inicio" ? (
              <ViewStateScopeProvider value={homeScopeValue}>
                <HomePage
                  shouldOpenComposer={composerController.pendingComposer}
                  composerPresetPost={composerController.composerPresetPost}
                  onComposerIntentHandled={composerController.handleComposerIntentHandled}
                  onComposerClosed={composerController.handleComposerClosed}
                  composerForumContext={composerController.composerForumContext}
                  renderOnlyComposer
                />
              </ViewStateScopeProvider>
            ) : null}
          </>
        </PostInteractionProvider>
      </AppShellProvider>
    </ProfileNavigationProvider>
  );
}
