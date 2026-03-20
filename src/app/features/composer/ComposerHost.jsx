import NewsComposerModal from "../../../components/modals/NewsComposerModal";
import { CURRENT_USER } from "../../../interfaces/Home/feature-data";
import useComposer from "./useComposer";

export default function ComposerHost() {
  const { composerState, closeComposer } = useComposer();

  return (
    <NewsComposerModal
      isOpen={composerState.isOpen}
      onClose={closeComposer}
      onPublish={closeComposer}
      presetPost={composerState.presetPost}
      currentUser={CURRENT_USER}
      forumContext={composerState.forumContext}
      availableForums={composerState.availableForums}
    />
  );
}
