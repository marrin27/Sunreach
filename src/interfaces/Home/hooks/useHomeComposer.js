import { useCallback, useMemo } from "react";

import { isMockApiMode } from "@/api/httpClient";
import useComposerState from "./useComposerState";
import {
  getForumsByMemberHandle,
  publishForumDraftOpinion,
  publishForumDraftPublication,
} from "@/features/forums/repositories";
import { createNews, createOpinion, getCurrentUser, publishHomeComposerDraft } from "../feature-data";
/**
 * Owns Home composer visibility, presets, forum targets, and publish behavior.
 *
 * Publishing delegates to the Home feature-data pipeline and forum repository
 * publishers, then appends newly created news to the Home timeline when the
 * publish result belongs in the main post.
 *
 * @param {object} params
 * @param {boolean} params.shouldOpenComposer Whether an external route intent
 * should open the composer.
 * @param {Function} params.onComposerIntentHandled Composer intent handled
 * callback.
 * @param {Function} params.onComposerClosed Composer closed callback.
 * @param {object|null} params.composerPresetPost Existing news used for edit
 * mode.
 * @param {Function} params.appendPublishedNews Timeline append callback.
 * @returns {object} Composer state, forum targets, and composer actions.
 */
export default function useHomeComposer({
  shouldOpenComposer,
  onComposerIntentHandled,
  onComposerClosed,
  composerPresetPost,
  appendPublishedNews,
}) {
  const currentUser = getCurrentUser();

  const availableForumTargets = useMemo(() => {
    // Forum targets come from mock memberships only; the real memberships
    // endpoint is consumed by the Forums provider instead.
    if (!isMockApiMode()) {
      return [];
    }

    return getForumsByMemberHandle(currentUser?.handle).map((forum) => ({
      id: forum.id,
      title: forum.title,
      bannerUrl: forum.bannerUrl ?? null,
      bannerAlt: forum.bannerAlt ?? forum.title,
    }));
  }, [currentUser?.handle]);

  const handlePublishNews = useCallback(
    async (payload) => {
      const result = await publishHomeComposerDraft(payload, {
        createNews,
        createOpinion,
        currentUser: getCurrentUser(),
        publishForumDraftOpinion,
        publishForumDraftPublication,
        dispatchForumPublishedEvent: () => {
          window.dispatchEvent(new CustomEvent("forum-content-published"));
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
    isOpen: isComposerOpen,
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
    isComposerOpen,
    activeComposerPreset,
    availableForumTargets,
    publishComposer,
    openComposer,
    openComposerWithPreset,
    closeComposer,
  };
}
