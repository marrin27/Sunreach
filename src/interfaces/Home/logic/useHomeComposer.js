import { useCallback, useMemo } from "react";

import useComposerState from "../../../shared/hooks/useComposerState";
import {
  getForosByMemberHandle,
  publishForoDraftOpinion,
  publishForoDraftPublication,
} from "../../../shared/repositories/forum";
import { createNews, CURRENT_USER, publishHomeComposerDraft } from "../feature-data";

export default function useHomeComposer({
  shouldOpenComposer,
  onComposerIntentHandled,
  onComposerClosed,
  composerPresetNews,
  appendPublishedNews,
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
        createNews,
        currentUser: CURRENT_USER,
        publishForoDraftOpinion,
        publishForoDraftPublication,
        dispatchForoPublishedEvent: () => {
          window.dispatchEvent(new CustomEvent("foro-content-published"));
        },
      });

      if (
        result?.shouldAppendToTimeline &&
        result?.createdType === "news" &&
        result?.createdItem
      ) {
        appendPublishedNews(result.createdItem);
      }

      return result?.createdItem ?? null;
    },
    [appendPublishedNews]
  );

  const {
    isOpen: isModalOpen,
    presetNews: activeComposerPreset,
    openComposer,
    openComposerWithPreset,
    closeComposer,
    publishComposer,
  } = useComposerState({
    shouldOpen: shouldOpenComposer,
    presetNews: composerPresetNews,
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
