/**
 * @file Feature local de app para ComposerHost.
 */
import NewsComposerModal from "../../../components/modals/NewsComposerModal";
import { CURRENT_USER } from "../../../shared/repositories/profile/currentUser";
import { useComposerContext } from "./ComposerProvider";

export default function ComposerHost() {
  const { composerState, closeComposer } = useComposerContext();

  return (
    <NewsComposerModal
      isOpen={composerState.isOpen}
      onClose={closeComposer}
      onPublish={closeComposer}
      presetNews={composerState.presetNews}
      currentUser={CURRENT_USER}
      forumContext={composerState.forumContext}
      availableForums={composerState.availableForums}
    />
  );
}
