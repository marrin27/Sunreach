import { useCallback, useMemo, useState } from "react";

import useConfirmAction from "@/hooks/useConfirmAction";

/**
 * Owns follow, unfollow, notification, limit, and confirmation actions.
 *
 * Preference mutations are delegated to the preferences owner, so this hook
 * never touches the internal shape of the follow state.
 *
 * @param {object} params
 * @param {object} params.preferences Preferences owner returned by
 * `useFollowingPreferences`.
 * @param {boolean} params.canFollowMore Whether the follow limit allows more
 * profiles.
 * @param {Array<object>} params.profiles Rendered profile list.
 * @returns {object} Follow action state, confirmation state, and action
 * handlers.
 */
export default function useFollowingUserActions({
  preferences,
  canFollowMore,
  profiles,
}) {
  const [attemptedFollowWhileLimited, setAttemptedFollowWhileLimited] = useState(false);
  const showFollowLimitNotice = attemptedFollowWhileLimited && !canFollowMore;

  const { setFollowingState, toggleNotifications, isFollowing, hasFeedback } = preferences;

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

      setFollowingState(userId, false);
    },
  });

  const pendingUnfollowUser = useMemo(
    () => profiles.find((profile) => profile.id === pendingUnfollowId) ?? null,
    [pendingUnfollowId, profiles]
  );

  const handleToggleNotifications = useCallback(
    (userId) => {
      toggleNotifications(userId);
    },
    [toggleNotifications]
  );

  const handleToggleFollowing = useCallback(
    (userId) => {
      const isCurrentlyFollowing = isFollowing(userId);

      if (!isCurrentlyFollowing && !canFollowMore) {
        setAttemptedFollowWhileLimited(true);
        return;
      }

      if (isCurrentlyFollowing) {
        requestUnfollowConfirm(userId);
        return;
      }

      setFollowingState(userId, true);
    },
    [canFollowMore, isFollowing, requestUnfollowConfirm, setFollowingState]
  );

  return {
    showFollowLimitNotice,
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
