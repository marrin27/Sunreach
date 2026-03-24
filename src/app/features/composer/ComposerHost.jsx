/**
 * @file Feature local de app para ComposerHost.
 */
import NewsComposerModal from "../../../components/modals/NewsComposerModal";
import { CURRENT_USER_PROFILE } from "../../../shared/repositories/currentUserRepository";
import { useComposerContext } from "./ComposerProvider";

export default function ComposerHost() {
  const { composerState, closeComposer } = useComposerContext();

  return (
    <NewsComposerModal
      isOpen={composerState.isOpen}
      onClose={closeComposer}
      onPublish={closeComposer}
      presetPost={composerState.presetPost}
      currentUser={CURRENT_USER_PROFILE}
      forumContext={composerState.forumContext}
      availableForums={composerState.availableForums}
    />
  );
}
