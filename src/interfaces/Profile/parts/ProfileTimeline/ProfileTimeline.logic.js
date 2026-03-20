import { useCallback, useEffect, useMemo } from "react";

import { useFeedback } from "../../../../shared/contexts/FeedbackContext";
import { useFeedInteraction } from "../../../../shared/contexts/FeedInteractionContext";
import { useUserLists } from "../../../../shared/contexts/UserListsContext";
import useDetailSelection from "../../../../shared/hooks/useDetailSelection";
import { LISTS_OVERVIEW } from "../../../../shared/repositories/listRepository";
import { CURRENT_PROFILE_HANDLE } from "../../../../shared/repositories/profileRepository";
import { getOpinionsByProfileHandle } from "../../../../shared/repositories/opinionRepository";

export default function useProfileTimelineLogic({
  profile,
  activeTab,
  onTabChange,
  onRememberState,
  onDetailVisibilityChange,
}) {
  const {
    selectedId: selectedPostId,
    setSelectedId: setSelectedPostId,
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

  const selectedPost = useMemo(() => {
    if (!selectedPostId) {
      return null;
    }

    return timelineEntries.find((entry) => entry.id === selectedPostId) ?? null;
  }, [selectedPostId, timelineEntries]);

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
    if (activeTab !== "posts" && selectedPostId != null) {
      closeDetail();
    }
  }, [activeTab, closeDetail, selectedPostId]);

  useEffect(() => {
    if (activeTab !== "opiniones" && selectedOpinionId != null) {
      closeOpinionDetail();
    }
  }, [activeTab, closeOpinionDetail, selectedOpinionId]);


  const isDetailOpen = Boolean(
    (activeTab === "posts" && selectedPost) ||
      (activeTab === "opiniones" && selectedOpinion)
  );

  useEffect(() => {
    onDetailVisibilityChange?.(isDetailOpen);
  }, [isDetailOpen, onDetailVisibilityChange]);

  const handleSelectPost = useCallback(
    (post, options = {}) => {
      if (!post?.id) {
        return;
      }

      onRememberState?.({ selectedPostId: post.id, selectedOpinionId: null });
      openFeedDetail?.({
        entityType: "news",
        entity: post,
        options: {
          ...options,
          routeContext: buildProfileRouteContext(post),
        },
      });
      openDetail(post.id);
    },
    [buildProfileRouteContext, onRememberState, openDetail, openFeedDetail]
  );

  const handleOpenDiscussionShortcut = useCallback(
    (post) => {
      if (!post?.id) {
        return;
      }

      onRememberState?.({ selectedPostId: post.id, selectedOpinionId: null });
      openFeedDetail?.({
        entityType: "news",
        entity: post,
        options: {
          conversationMode: "discursion",
          routeContext: buildProfileRouteContext(post),
        },
      });
      openDiscussion(post.id);
    },
    [buildProfileRouteContext, onRememberState, openDiscussion, openFeedDetail]
  );

  const handleSelectOpinion = useCallback(
    (opinion, options = {}) => {
      if (!opinion?.id) {
        return;
      }

      onRememberState?.({ selectedOpinionId: opinion.id, selectedPostId: null });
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

  const handleClosePostDetail = useCallback(() => {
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
      setSelectedPostId(null);
      closeOpinionDetail();
      onTabChange?.(tabId);
      onRememberState?.({
        activeTab: tabId,
        selectedPostId: null,
        selectedOpinionId: null,
      });
    },
    [activeTab, closeDetail, closeOpinionDetail, onRememberState, onTabChange, setSelectedPostId]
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
        showFeedback({ message: `Lista "${list.name}" quitada de guardadas` });
        return;
      }

      saveList(list);
      showFeedback({ message: `Lista "${list.name}" guardada` });
    },
    [removeList, saveList, savedListIds, showFeedback]
  );

  return {
    detailConversationMode,
    selectedPost,
    selectedOpinion,
    timelineEntries,
    profileOpinions,
    profileLists,
    isOwnProfile,
    savedListIds,
    handleSelectPost,
    handleSelectOpinion,
    handleOpenDiscussionShortcut,
    handleClosePostDetail,
    handleCloseOpinionDetail,
    handleTabChange,
    handleToggleSaveList,
  };
}
