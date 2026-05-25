import { useCallback, useEffect, useMemo } from "react";

import { useFeedback } from "@/components/feedback/context/FeedbackContext";
import { useFeedInteraction } from "@/components/feeds/behavior/context/FeedInteractionContext";
import { useUserLists } from "../../../../../features/lists/contexts/UserListsContext";
import { useI18n } from "@/i18n/I18nContext";
import useDetailSelection from "../../../../../hooks/useDetailSelection";
import { LISTS_OVERVIEW } from "../../../../../features/lists/repositories/listRepository";
import { CURRENT_PROFILE_HANDLE } from "@/repositories/profile/currentUser";
import { getOpinionsByProfileHandle } from "../../../../../repositories/opinion/selectors";
import { getListDisplayName } from "../../../../../features/lists/model/listFormatting";
import { createProfileFeedBehaviorContract } from "../../../adapters/ProfileFeedAdapter";
import { buildProfileTabPath } from "@/application/navigation/viewPaths";

/**
 * Controls Profile timeline tabs, embedded detail fallback, and list actions.
 *
 * Profile timelines can open routed feed detail when the app shell supports it,
 * or fall back to local embedded detail state. The hook also derives profile
 * opinions and lists using the canonical repositories.
 *
 * @param {Object} options - Timeline controller inputs.
 * @param {Object} options.profile - Current profile entity.
 * @param {string} options.activeTab - Current profile tab.
 * @param {Function} options.onTabChange - Parent tab change callback.
 * @param {Function} options.onRememberState - Parent state persistence callback.
 * @param {Function} options.onDetailVisibilityChange - Reports embedded detail visibility.
 * @returns {Object} Timeline data, feed contracts, selected detail state, and handlers.
 */
export default function useProfileTimelineController({
  profile,
  isOwnProfile: explicitIsOwnProfile,
  activeTab,
  onTabChange,
  onRememberState,
  onDetailVisibilityChange,
}) {
  const {
    selectedId: selectedNewsId,
    setSelectedId: setSelectedNewsId,
    detailConversationMode,
    openDetail,
    closeDetail,
  } = useDetailSelection();
  const {
    selectedId: selectedOpinionId,
    openDetail: openOpinionDetail,
    closeDetail: closeOpinionDetail,
  } = useDetailSelection();
  const { lists: savedLists, saveList, removeList } = useUserLists();
  const { t } = useI18n();
  const { showFeedback } = useFeedback();
  const { openFeedDetail, closeFeedDetail } = useFeedInteraction();

  const normalizedProfileHandle = profile?.handle?.toLowerCase() ?? "";
  const isOwnProfile =
    typeof explicitIsOwnProfile === "boolean"
      ? explicitIsOwnProfile
      : normalizedProfileHandle === CURRENT_PROFILE_HANDLE.toLowerCase();

  const timelineEntries = useMemo(() => profile?.timeline ?? [], [profile?.timeline]);

  const profileOpinions = useMemo(() => {
    if (!normalizedProfileHandle) {
      return [];
    }

    return getOpinionsByProfileHandle(normalizedProfileHandle);
  }, [normalizedProfileHandle]);

  const profileLists = useMemo(() => {
    if (isOwnProfile) {
      // Own profile shows the user's private/current lists from context.
      return savedLists.filter((list) => list.createdBy?.isCurrentUser);
    }

    // Other profiles expose only public lists backed by the lists repository.
    return LISTS_OVERVIEW.filter(
      (list) =>
        list.visibility === "public" &&
        list.createdBy?.handle?.toLowerCase() === normalizedProfileHandle
    );
  }, [isOwnProfile, normalizedProfileHandle, savedLists]);

  const selectedNews = useMemo(() => {
    if (!selectedNewsId) {
      return null;
    }

    return timelineEntries.find((entry) => entry.id === selectedNewsId) ?? null;
  }, [selectedNewsId, timelineEntries]);

  const selectedOpinion = useMemo(() => {
    if (!selectedOpinionId) {
      return null;
    }

    return profileOpinions.find((entry) => entry.id === selectedOpinionId) ?? null;
  }, [profileOpinions, selectedOpinionId]);

  const buildProfileRouteContext = useCallback(
    (entry) => {
      const handleValue = entry?.handle ?? profile?.handle;
      if (!handleValue) {
        return null;
      }

      // Feed detail routes need a scope context so profile-owned entities close
      // back into `/@handle/...` instead of the generic feed route.
      return {
        handle: String(handleValue).replace(/^@+/, ""),
        scopeType: "handle",
      };
    },
    [profile?.handle]
  );

  useEffect(() => {
    if (activeTab !== "news" && selectedNewsId != null) {
      // Detail state belongs to the tab that opened it; switching tabs clears it
      // so stale embedded detail cannot render under another category.
      closeDetail();
    }
  }, [activeTab, closeDetail, selectedNewsId]);

  useEffect(() => {
    if (activeTab !== "opinions" && selectedOpinionId != null) {
      closeOpinionDetail();
    }
  }, [activeTab, closeOpinionDetail, selectedOpinionId]);


  const isDetailOpen = Boolean(
    (activeTab === "news" && selectedNews) ||
      (activeTab === "opinions" && selectedOpinion)
  );

  useEffect(() => {
    onDetailVisibilityChange?.(isDetailOpen);
  }, [isDetailOpen, onDetailVisibilityChange]);

  const profileNewsFeedBehaviorContract = useMemo(
    () =>
      createProfileFeedBehaviorContract({
        entityType: "news",
        openFeedDetail,
        resolveRouteContext: buildProfileRouteContext,
        originPath: buildProfileTabPath(profile?.handle, activeTab),
        // Fallback is only used when routed feed detail is unavailable, keeping
        // the same comment/conversation options in local state.
        onFallbackDetail: (news, options = {}) => openDetail(news.id, options),
        afterOpen: (news) => onRememberState?.({ selectedNewsId: news.id, selectedOpinionId: null }),
      }),
    [activeTab, buildProfileRouteContext, onRememberState, openDetail, openFeedDetail, profile?.handle]
  );

  const profileOpinionFeedBehaviorContract = useMemo(
    () =>
      createProfileFeedBehaviorContract({
        entityType: "opinion",
        openFeedDetail,
        resolveRouteContext: buildProfileRouteContext,
        originPath: buildProfileTabPath(profile?.handle, activeTab),
        onFallbackDetail: (opinion, options = {}) => openOpinionDetail(opinion.id, options),
        afterOpen: (opinion) => onRememberState?.({ selectedOpinionId: opinion.id, selectedNewsId: null }),
      }),
    [activeTab, buildProfileRouteContext, onRememberState, openFeedDetail, openOpinionDetail, profile?.handle]
  );

  const handleCloseNewsDetail = useCallback(() => {
    closeFeedDetail?.();
    closeDetail();
  }, [closeDetail, closeFeedDetail]);

  const handleCloseOpinionDetail = useCallback(() => {
    closeFeedDetail?.();
    closeOpinionDetail();
    onRememberState?.({ selectedOpinionId: null });
  }, [closeFeedDetail, closeOpinionDetail, onRememberState]);

  const handleTabChange = useCallback(
    (tabId) => {
      if (tabId === activeTab) {
        return;
      }

      // Tab changes clear both detail channels before notifying the parent route
      // state; a selected item must be re-established by an explicit click.
      closeDetail();
      setSelectedNewsId(null);
      closeOpinionDetail();
      onTabChange?.(tabId);
      onRememberState?.({
        activeTab: tabId,
        selectedNewsId: null,
        selectedOpinionId: null,
      });
    },
    [activeTab, closeDetail, closeOpinionDetail, onRememberState, onTabChange, setSelectedNewsId]
  );

  const savedListIds = useMemo(
    () => new Set(savedLists.map((list) => list.id)),
    [savedLists]
  );

  const handleToggleSaveList = useCallback(
    (event, list) => {
      event?.stopPropagation();
      if (!list?.id) {
        return;
      }

      if (savedListIds.has(list.id)) {
        removeList(list.id);
        showFeedback({
          message: t(
            "lists.feedback.removedSaved",
            { name: getListDisplayName(list, t) },
            `Lista "${getListDisplayName(list, t)}" quitada de guardadas`
          ),
        });
        return;
      }

      saveList(list);
      showFeedback({
        message: t(
          "lists.feedback.saved",
          { name: getListDisplayName(list, t) },
          `Lista "${getListDisplayName(list, t)}" guardada`
        ),
      });
    },
    [removeList, saveList, savedListIds, showFeedback, t]
  );

  return {
    detailConversationMode,
    selectedNews,
    selectedOpinion,
    timelineEntries,
    profileOpinions,
    profileLists,
    isOwnProfile,
    savedListIds,
    profileNewsFeedBehaviorContract,
    profileOpinionFeedBehaviorContract,
    handleCloseNewsDetail,
    handleCloseOpinionDetail,
    handleTabChange,
    handleToggleSaveList,
  };
}
