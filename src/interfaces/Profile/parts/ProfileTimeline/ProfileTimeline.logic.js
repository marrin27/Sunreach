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
    openDiscussion,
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

  const handleSelectNews = useCallback(
    (news, options = {}) => {
      if (!news?.id) {
        return;
      }

      onRememberState?.({ selectedNewsId: news.id, selectedOpinionId: null });
      openFeedDetail?.({
        entityType: "news",
        entity: news,
        options: {
          ...options,
          routeContext: buildProfileRouteContext(news),
        },
      });
      openDetail(news.id);
    },
    [buildProfileRouteContext, onRememberState, openDetail, openFeedDetail]
  );

  const handleOpenDiscussionShortcut = useCallback(
    (news) => {
      if (!news?.id) {
        return;
      }

      onRememberState?.({ selectedNewsId: news.id, selectedOpinionId: null });
      openFeedDetail?.({
        entityType: "news",
        entity: news,
        options: {
          conversationMode: "discursion",
          routeContext: buildProfileRouteContext(news),
        },
      });
      openDiscussion(news.id);
    },
    [buildProfileRouteContext, onRememberState, openDiscussion, openFeedDetail]
  );

  const handleSelectOpinion = useCallback(
    (opinion, options = {}) => {
      if (!opinion?.id) {
        return;
      }

      onRememberState?.({ selectedOpinionId: opinion.id, selectedNewsId: null });
      openFeedDetail?.({
        entityType: "opinion",
        entity: opinion,
        options: {
          ...options,
          routeContext: buildProfileRouteContext(opinion),
        },
      });
      openOpinionDetail(opinion.id);
    },
    [buildProfileRouteContext, onRememberState, openFeedDetail, openOpinionDetail]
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
    handleSelectNews,
    handleSelectOpinion,
    handleOpenDiscussionShortcut,
    handleCloseNewsDetail,
    handleCloseOpinionDetail,
    handleTabChange,
    handleToggleSaveList,
  };
}
