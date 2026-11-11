import { useCallback, useEffect, useMemo } from "react";

import { useFeedback } from "@/components/feedback/context/FeedbackContext";
import { usePostInteraction } from "@/components/posts/behavior/context/PostInteractionContext";
import { useUserLists } from "@/features/lists/contexts/ListsUserContext";
import { useI18n } from "@/i18n/I18nContext";
import { LISTS_OVERVIEW } from "@/features/lists/repositories/lists.repository";
import { getCurrentUser } from "@/features/user/repositories/currentUser";
import { getOpinionsByUserHandle } from "@/features/posts/entities/opinion";
import { getListDisplayName } from "@/features/lists/model/listFormatting";
import { createProfilePostBehaviorContract } from "../../../adapters/ProfilePostAdapter";
import { buildProfileTabPath } from "@/application/routing/viewPaths";

/**
 * Controls Profile timeline tabs and post behavior contracts.
 *
 * Profile timelines open routed post detail via behavior contracts.
 * Local embedded detail fallback has been removed.
 *
 * @param {Object} options - Timeline controller inputs.
 * @param {Object} options.profile - Current profile entity.
 * @param {string} options.activeTab - Current profile tab.
 * @param {Function} options.onTabChange - Parent tab change callback.
 * @param {Function} options.onRememberState - Parent state persistence callback.
 * @returns {Object} Timeline data, post contracts, and handlers.
 */
export default function useProfileTimelineController({
  profile,
  isOwnProfile: explicitIsOwnProfile,
  activeTab,
  onTabChange,
  onRememberState,
}) {
  const { openPostDetail } = usePostInteraction();
  const { lists: savedLists, saveList } = useUserLists();
  const { t } = useI18n();
  const { showFeedback } = useFeedback();

  const normalizedUserHandle = profile?.handle?.toLowerCase() ?? "";
  const isOwnProfile =
    typeof explicitIsOwnProfile === "boolean"
      ? explicitIsOwnProfile
      : normalizedUserHandle === (getCurrentUser()?.handle ?? "").toLowerCase();

  const timelineEntries = useMemo(() => profile?.timeline ?? [], [profile?.timeline]);

  const profileOpinions = useMemo(() => {
    if (!normalizedUserHandle) {
      return [];
    }

    return getOpinionsByUserHandle(normalizedUserHandle);
  }, [normalizedUserHandle]);

  const profileLists = useMemo(() => {
    if (isOwnProfile) {
      return savedLists.filter((list) => list.createdBy?.isCurrentUser);
    }

    return LISTS_OVERVIEW.filter(
      (list) =>
        list.visibility === "public" &&
        list.createdBy?.handle?.toLowerCase() === normalizedUserHandle
    );
  }, [isOwnProfile, normalizedUserHandle, savedLists]);

  const buildProfileRouteContext = useCallback(
    (entry) => {
      const handleValue = entry?.handle ?? profile?.handle;
      if (!handleValue) {
        return null;
      }

      return {
        handle: String(handleValue).replace(/^@+/, ""),
        scopeType: "handle",
      };
    },
    [profile?.handle]
  );

  const profileNewsPostBehaviorContract = useMemo(
    () =>
      createProfilePostBehaviorContract({
        entityType: "news",
        openPostDetail,
        resolveRouteContext: buildProfileRouteContext,
        originPath: buildProfileTabPath(profile?.handle, activeTab),
        rememberProfileState: onRememberState,
      }),
    [activeTab, buildProfileRouteContext, onRememberState, openPostDetail, profile?.handle]
  );

  const profileOpinionPostBehaviorContract = useMemo(
    () =>
      createProfilePostBehaviorContract({
        entityType: "opinion",
        openPostDetail,
        resolveRouteContext: buildProfileRouteContext,
        originPath: buildProfileTabPath(profile?.handle, activeTab),
        rememberProfileState: onRememberState,
      }),
    [activeTab, buildProfileRouteContext, onRememberState, openPostDetail, profile?.handle]
  );

  const handleTabChange = useCallback(
    (tabId) => {
      if (tabId === activeTab) {
        return;
      }

      onTabChange?.(tabId);
      onRememberState?.({
        activeTab: tabId,
      });
    },
    [activeTab, onRememberState, onTabChange]
  );

  const savedListIds = useMemo(
    () => new Set(savedLists.map((list) => list.id)),
    [savedLists]
  );

  const handleToggleSaveList = useCallback(
    async (event, list) => {
      event?.stopPropagation();
      if (!list?.id) {
        return;
      }

      if (savedListIds.has(list.id)) {
        return;
      }

      try {
        await saveList(list);
        showFeedback({
          message: t(
            "lists.feedback.saved",
            { name: getListDisplayName(list, t) },
            `List "${getListDisplayName(list, t)}" saved`
          ),
        });
      } catch (error) {
        showFeedback({ message: t("lists.errors.actionFailed", {}, "The list action could not be completed.") });
        // eslint-disable-next-line no-console
        console.error("Public list could not be saved", error);
      }
    },
    [saveList, savedListIds, showFeedback, t]
  );

  return {
    timelineEntries,
    profileOpinions,
    profileLists,
    isOwnProfile,
    savedListIds,
    profileNewsPostBehaviorContract,
    profileOpinionPostBehaviorContract,
    handleTabChange,
    handleToggleSaveList,
  };
}