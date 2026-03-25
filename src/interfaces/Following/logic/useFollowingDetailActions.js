import { useCallback, useMemo, useState } from "react";

import useConfirmAction from "../../../shared/hooks/useConfirmAction";
import useTransientFeedback from "../../../shared/hooks/useTransientFeedback";

export default function useFollowingDetailActions({
  profilePreferences,
  setProfilePreferences,
  profileDefaults,
  canFollowMore,
  profiles,
}) {
  const [showFollowLimitNotice, setShowFollowLimitNotice] = useState(false);
  const { hasFeedback, triggerFeedback } = useTransientFeedback({ durationMs: 700 });

  const updateFollowingState = useCallback(
    (profileId, nextIsFollowing) => {
      setProfilePreferences((previous) => {
        const current = previous[profileId] ?? {};
        const defaults = profileDefaults.get(profileId) ?? {
          notificationsEnabled: true,
        };

        const nextNotificationsEnabled = nextIsFollowing
          ? current.notificationsEnabled ?? defaults.notificationsEnabled
          : false;

        return {
          ...previous,
          [profileId]: {
            ...current,
            isFollowing: nextIsFollowing,
            notificationsEnabled: nextNotificationsEnabled,
          },
        };
      });
      triggerFeedback(profileId, "following");
    },
    [profileDefaults, setProfilePreferences, triggerFeedback]
  );

  const {
    pendingValue: pendingUnfollowId,
    isOpen: isUnfollowConfirmOpen,
    requestConfirm: requestUnfollowConfirm,
    cancelConfirm: cancelUnfollowConfirm,
    confirmAction: confirmUnfollow,
  } = useConfirmAction({
    onConfirm: (profileId) => {
      if (!profileId) {
        return;
      }

      updateFollowingState(profileId, false);
    },
  });

  const pendingUnfollowProfile = useMemo(
    () => profiles.find((profile) => profile.id === pendingUnfollowId) ?? null,
    [pendingUnfollowId, profiles]
  );

  const handleToggleNotifications = useCallback(
    (profileId) => {
      setProfilePreferences((previous) => {
        const current = previous[profileId] ?? {};
        if (current.isFollowing === false) {
          return previous;
        }

        const nextNotificationsEnabled = !(current.notificationsEnabled !== false);
        return {
          ...previous,
          [profileId]: {
            ...current,
            notificationsEnabled: nextNotificationsEnabled,
          },
        };
      });
      triggerFeedback(profileId, "notifications");
    },
    [setProfilePreferences, triggerFeedback]
  );

  const handleToggleFollowing = useCallback(
    (profileId) => {
      const currentPreferences = profilePreferences[profileId] ?? {};
      const isCurrentlyFollowing = currentPreferences.isFollowing !== false;

      if (!isCurrentlyFollowing && !canFollowMore) {
        setShowFollowLimitNotice(true);
        return;
      }

      if (isCurrentlyFollowing) {
        requestUnfollowConfirm(profileId);
        return;
      }

      updateFollowingState(profileId, true);
    },
    [canFollowMore, profilePreferences, requestUnfollowConfirm, updateFollowingState]
  );

  return {
    showFollowLimitNotice,
    setShowFollowLimitNotice,
    hasFeedback,
    isUnfollowConfirmOpen,
    pendingUnfollowId,
    pendingUnfollowProfile,
    cancelUnfollowConfirm,
    confirmUnfollow,
    handleToggleNotifications,
    handleToggleFollowing,
  };
}
