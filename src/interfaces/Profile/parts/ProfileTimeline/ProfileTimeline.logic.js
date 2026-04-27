import { useCallback, useEffect, useMemo } from "react";

import { useFeedback } from "../../../../shared/contexts/FeedbackContext";
import { useFeedInteraction } from "../../../../shared/contexts/FeedInteractionContext";
import { useUserLists } from "../../../../features/lists/contexts/UserListsContext";
import { useI18n } from "../../../../shared/contexts/I18nContext";
import useDetailSelection from "../../../../shared/hooks/useDetailSelection";
import { LISTS_OVERVIEW } from "../../../../features/lists/repositories/listRepository";
import { CURRENT_PROFILE_HANDLE } from "../../../../shared/domain/profiles";
import { getOpinionsByProfileHandle } from "../../../../shared/repositories/opinion/selectors";
import { getListDisplayName } from "../../../../shared/utils/listLocalization";
import { createProfileFeedBehaviorContract } from "../../logic/ProfileFeedAdapter";
import { buildProfileTabPath } from "../../../../app/next/routing/helpers/viewRouteHelpers";

export default function useProfileTimelineLogic({
  profile,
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
    normalizedProfileHandle === CURRENT_PROFILE_HANDLE.toLowerCase();

  const timelineEntries = useMemo(() => profile?.timeline ?? [], [profile?.timeline]);

  const profileOpinions = useMemo(() => {
    if (!normalizedProfileHandle) {
      return [];
    }

    return getOpinionsByProfileHandle(normalizedProfileHandle);
  }, [normalizedProfileHandle]);

  const profileLists = useMemo(() => {
    if (isOwnProfile) {
      return savedLists.filter((list) => list.createdBy?.isCurrentUser);
    }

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

      return {
        handle: String(handleValue).replace(/^@+/, ""),
        scopeType: "handle",
      };
    },
    [profile?.handle]
  );

  useEffect(() => {
    if (activeTab !== "news" && selectedNewsId != null) {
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
