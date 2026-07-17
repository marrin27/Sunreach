import { useCallback, useMemo, useState } from "react";

import useConfirmAction from "../../../hooks/useConfirmAction";
import useTransientFeedback from "./useTransientFeedback";

/**
 * Owns follow, unfollow, notification, limit, and confirmation actions.
 *
 * The hook keeps profile preference mutations in one place so follow-state,
 * notification-state, transient feedback, and unfollow confirmation stay
 * consistent.
 *
 * @param {object} params
 * @param {object} params.profilePreferences Preferences keyed by profile id.
 * @param {Function} params.setProfilePreferences Preferences state setter.
 * @param {Map<string, object>} params.profileDefaults Default preference map.
 * @param {boolean} params.canFollowMore Whether the follow limit allows more
 * profiles.
 * @param {Array<object>} params.profiles Rendered profile list.
 * @returns {object} Follow action state, confirmation state, and action
 * handlers.
 */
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
    (userId, nextIsFollowing) => {
      setProfilePreferences((previous) => {
        const current = previous[userId] ?? {};
        const defaults = profileDefaults.get(userId) ?? {
          notificationsEnabled: true,
        };

        const nextNotificationsEnabled = nextIsFollowing
          ? current.notificationsEnabled ?? defaults.notificationsEnabled
          : false;

        return {
          ...previous,
          [userId]: {
            ...current,
            isFollowing: nextIsFollowing,
            notificationsEnabled: nextNotificationsEnabled,
          },
        };
      });
      triggerFeedback(userId, "following");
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
    onConfirm: (userId) => {
      if (!userId) {
        return;
      }

      updateFollowingState(userId, false);
    },
  });

  const pendingUnfollowUser = useMemo(
    () => profiles.find((profile) => profile.id === pendingUnfollowId) ?? null,
    [pendingUnfollowId, profiles]
  );

  const handleToggleNotifications = useCallback(
    (userId) => {
      setProfilePreferences((previous) => {
        const current = previous[userId] ?? {};
        if (current.isFollowing === false) {
          return previous;
        }

        const nextNotificationsEnabled = !(current.notificationsEnabled !== false);
        return {
          ...previous,
          [userId]: {
            ...current,
            notificationsEnabled: nextNotificationsEnabled,
          },
        };
      });
      triggerFeedback(userId, "notifications");
    },
    [setProfilePreferences, triggerFeedback]
  );

  const handleToggleFollowing = useCallback(
    (userId) => {
      const currentPreferences = profilePreferences[userId] ?? {};
      const isCurrentlyFollowing = currentPreferences.isFollowing !== false;

      if (!isCurrentlyFollowing && !canFollowMore) {
        setShowFollowLimitNotice(true);
        return;
      }

      if (isCurrentlyFollowing) {
        requestUnfollowConfirm(userId);
        return;
      }

      updateFollowingState(userId, true);
    },
    [canFollowMore, profilePreferences, requestUnfollowConfirm, updateFollowingState]
  );

  return {
    showFollowLimitNotice,
    setShowFollowLimitNotice,
    hasFeedback,
    isUnfollowConfirmOpen,
    pendingUnfollowId,
    pendingUnfollowUser,
    cancelUnfollowConfirm,
    confirmUnfollow,
    handleToggleNotifications,
    handleToggleFollowing,
  };
}
