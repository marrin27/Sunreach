import { useCallback, useMemo, useState } from "react";

import { useFollowState } from "./useFollowState";
import useModalState from "@/hooks/useModalState";

/**
 * Owns modal and action state for profile header/detail controls.
 *
 * Includes profile media viewing, follow/unfollow state, notification toggles,
 * reputation dialog state, edit modal state, and crop-derived image styles.
 *
 * @param {Object} options - Detail action inputs.
 * @param {Object|null} options.profile - Current profile entity.
 * @param {boolean} options.profileInitialFollowing - Initial follow state.
 * @param {boolean} options.profileNotificationsEnabled - Initial notifications state.
 * @returns {Object} Modal state, follow state, media viewer projection, and handlers.
 */
export default function useProfileDetailActions({
  profile,
  profileInitialFollowing,
  profileNotificationsEnabled,
}) {
  const {
    preset: profileMediaViewer,
    openModal: openProfileMediaViewerModal,
    closeModal: closeProfileMediaViewerModal,
  } = useModalState();

  const {
    isFollowing,
    notificationsEnabled,
    isUnfollowConfirmOpen,
    canManageFollow,
    handleToggleFollow,
    handleCancelUnfollow,
    handleConfirmUnfollow,
    handleToggleNotifications,
  } = useFollowState(profileInitialFollowing, profileNotificationsEnabled);

  const [isReputationDialogOpen, setIsReputationDialogOpen] = useState(false);

  const {
    isOpen: isEditModalOpen,
    openModal: openEditModal,
    closeModal: closeEditModal,
  } = useModalState();

  const handleOpenProfileMediaViewer = useCallback(
    (type) => {
      if (!profile) {
        return;
      }

      const isAvatar = type === "avatar";
      const mediaUrl = isAvatar ? profile.avatarUrl : profile.coverImage;
      if (!mediaUrl) {
        return;
      }

      // PostMediaViewer expects post-shaped media, so the raw profile media is
      // first stored as a lightweight modal preset and projected below.
      openProfileMediaViewerModal({
        type,
        mediaUrl,
        alt: isAvatar
          ? `Avatar of ${profile.displayName}`
          : profile.coverAlt ?? "Profile header image",
      });
    },
    [openProfileMediaViewerModal, profile]
  );

  const handleOpenReputationDialog = useCallback((event) => {
    event?.stopPropagation();
    setIsReputationDialogOpen(true);
  }, []);

  const handleSaveProfileChanges = useCallback(
    (updatedProfile) => {
      if (!profile || !updatedProfile) return;
      // In-memory mock data: mutate the shared object to keep existing
      // references in timeline/header consumers coherent, but guard against
      // null and avoid Object.assign on a possibly-frozen object.
      Object.keys(updatedProfile).forEach((key) => {
        profile[key] = updatedProfile[key];
      });
    },
    [profile]
  );

  const buildCropImageStyle = useCallback((crop) => {
    if (!crop?.rect) {
      return undefined;
    }

    const centerX = (crop.rect.x + crop.rect.width / 2) * 100;
    const centerY = (crop.rect.y + crop.rect.height / 2) * 100;
    // Crops are stored as normalized geometry. CSS transform origin recreates
    // the selected focal point without changing the source image asset.
    const style = { transformOrigin: `${centerX}% ${centerY}%` };

    if (crop.zoom && crop.zoom !== 1) {
      style.transform = `scale(${crop.zoom})`;
    }

    return style;
  }, []);


  const profileViewerNews = useMemo(() => {
    if (!profileMediaViewer || !profile) {
      return null;
    }

    // Adapt profile media into the post viewer contract instead of introducing
    // a second media-viewer shape for avatars and covers.
    return {
      id: profile.id ?? "profile-media",
      displayName: profile.displayName ?? "",
      handle: profile.handle ?? "",
      avatarUrl: profile.avatarUrl ?? null,
      text: "",
      publishedAt: profile.joined ?? null,
      media: null,
      attachments: { media: [], links: [] },
      comments: [],
      stats: { replies: 0, retweets: 0, likes: 0, dislikes: 0, views: 0 },
    };
  }, [profile, profileMediaViewer]);

  const profileViewerMediaItems = useMemo(() => {
    if (!profileMediaViewer) {
      return [];
    }

    return [
      {
        id: `profile-media-${profileMediaViewer.type}`,
        type: "image",
        url: profileMediaViewer.mediaUrl,
        alt: profileMediaViewer.alt,
        objectFit: "cover",
        mediaRole: profileMediaViewer.type === "avatar" ? "avatar" : "cover",
      },
    ];
  }, [profileMediaViewer]);
  const handlers = useMemo(
    () => ({
      handleToggleFollow,
      handleCancelUnfollow,
      handleConfirmUnfollow,
      handleToggleNotifications,
      handleOpenProfileMediaViewer,
      handleCloseProfileMediaViewer: closeProfileMediaViewerModal,
      handleOpenReputationDialog,
      handleCloseReputationDialog: () => setIsReputationDialogOpen(false),
      handleOpenEditModal: openEditModal,
      handleCloseEditModal: closeEditModal,
      handleSaveProfileChanges,
      buildCropImageStyle,
    }),
    [
      buildCropImageStyle,
      closeEditModal,
      closeProfileMediaViewerModal,
      handleCancelUnfollow,
      handleConfirmUnfollow,
      handleOpenProfileMediaViewer,
      handleOpenReputationDialog,
      handleSaveProfileChanges,
      handleToggleFollow,
      handleToggleNotifications,
      openEditModal,
    ]
  );

  return {
    profileMediaViewer,
    isFollowing,
    notificationsEnabled,
    isUnfollowConfirmOpen,
    canManageFollow,
    isReputationDialogOpen,
    isEditModalOpen,
    profileViewerNews,
    profileViewerMediaItems,
    handlers,
  };
}
