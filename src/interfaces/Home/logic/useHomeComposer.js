import { useCallback, useMemo } from "react";

import useComposerState from "../../../shared/hooks/useComposerState";
import {
  getForosByMemberHandle,
  publishForoDraftOpinion,
  publishForoDraftPublication,
} from "../../../shared/repositories/forumRepository";
import { createPost, CURRENT_USER, publishHomeComposerDraft } from "../data";

export default function useHomeComposer({
  shouldOpenComposer,
  onComposerIntentHandled,
  onComposerClosed,
  composerPresetPost,
  appendPublishedPost,
}) {
  const availableForumTargets = useMemo(
    () =>
      getForosByMemberHandle(CURRENT_USER.handle).map((forum) => ({
        id: forum.id,
        title: forum.title,
        bannerUrl: forum.bannerUrl ?? null,
        bannerAlt: forum.bannerAlt ?? forum.title,
      })),
    []
  );

  const handlePublishNews = useCallback(
    async (payload) => {
      const result = await publishHomeComposerDraft(payload, {
        createPost,
        currentUser: CURRENT_USER,
        publishForoDraftOpinion,
        publishForoDraftPublication,
        dispatchForoPublishedEvent: () => {
          window.dispatchEvent(new CustomEvent("foro-content-published"));
        },
      });

      if (
        result?.shouldAppendToTimeline &&
        result?.createdType === "post" &&
        result?.createdItem
      ) {
        appendPublishedPost(result.createdItem);
      }

      return result?.createdItem ?? null;
    },
    [appendPublishedPost]
  );

  const {
    isOpen: isModalOpen,
    presetPost: activeComposerPreset,
    openComposer,
    openComposerWithPreset,
    closeComposer,
    publishComposer,
  } = useComposerState({
    shouldOpen: shouldOpenComposer,
    presetPost: composerPresetPost,
    onIntentHandled: onComposerIntentHandled,
    onClosed: onComposerClosed,
    onPublish: handlePublishNews,
  });

  return {
    isModalOpen,
    activeComposerPreset,
    availableForumTargets,
    publishComposer,
    openComposer,
    openComposerWithPreset,
    closeComposer,
  };
}
