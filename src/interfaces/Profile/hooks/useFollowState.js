import { useCallback, useEffect, useReducer } from "react";

import { isMockApiMode } from "@/api/httpClient";

/**
 * Manages follow and notification state for a single Profile page.
 *
 * Notifications remember their last enabled value while the user is following.
 * Unfollowing disables notifications but stores the preference so following the
 * same profile again can restore it.
 *
 * State is owned by a single reducer so there is exactly one writer for the
 * follow/notification preference — no shared mutable ref that can race between
 * effects and handlers.
 *
 * @param {boolean} [profileInitialFollowing=false] - Initial follow state.
 * @param {boolean} [profileNotificationsEnabled=false] - Initial notifications state.
 * @returns {Object} Follow state, notification state, confirmation state, and handlers.
 */
const initialState = (profileInitialFollowing, profileNotificationsEnabled) => ({
  isFollowing: Boolean(profileInitialFollowing),
  notificationsEnabled: Boolean(profileNotificationsEnabled),
  savedNotificationPref: Boolean(profileNotificationsEnabled),
  isUnfollowConfirmOpen: false,
});

function followReducer(state, action) {
  switch (action.type) {
    case "FOLLOW":
      return {
        ...state,
        isFollowing: true,
        notificationsEnabled: state.savedNotificationPref ?? true,
        isUnfollowConfirmOpen: false,
      };
    case "REQUEST_UNFOLLOW":
      return { ...state, isUnfollowConfirmOpen: true };
    case "CANCEL_UNFOLLOW":
      return { ...state, isUnfollowConfirmOpen: false };
    case "CONFIRM_UNFOLLOW":
      return {
        ...state,
        isFollowing: false,
        savedNotificationPref: state.notificationsEnabled,
        notificationsEnabled: false,
        isUnfollowConfirmOpen: false,
      };
    case "TOGGLE_NOTIFICATIONS":
      if (!state.isFollowing) return state;
      return { ...state, notificationsEnabled: !state.notificationsEnabled };
    case "RESET":
      return initialState(action.profileInitialFollowing, action.profileNotificationsEnabled);
    default:
      return state;
  }
}

export function useFollowState(profileInitialFollowing = false, profileNotificationsEnabled = false) {
  const [state, dispatch] = useReducer(
    followReducer,
    undefined,
    () => initialState(profileInitialFollowing, profileNotificationsEnabled)
  );
  const { isFollowing, notificationsEnabled, isUnfollowConfirmOpen } = state;

  // The backend has no follow or notification-preference endpoints in v0, so
  // these controls are disabled in real mode instead of pretending to persist.
  const canManageFollow = isMockApiMode("user");

  const handleToggleFollow = useCallback(() => {
    if (!canManageFollow) {
      return;
    }

    if (isFollowing) {
      dispatch({ type: "REQUEST_UNFOLLOW" });
      return;
    }
    dispatch({ type: "FOLLOW" });
  }, [canManageFollow, isFollowing]);

  const handleCancelUnfollow = useCallback(() => {
    dispatch({ type: "CANCEL_UNFOLLOW" });
  }, []);

  const handleConfirmUnfollow = useCallback(() => {
    if (!canManageFollow) {
      return;
    }

    dispatch({ type: "CONFIRM_UNFOLLOW" });
  }, [canManageFollow]);

  const handleToggleNotifications = useCallback(() => {
    if (!canManageFollow) {
      return;
    }

    dispatch({ type: "TOGGLE_NOTIFICATIONS" });
  }, [canManageFollow]);

  // Reset local state when the underlying profile identity changes (new profile
  // passed via props). Uses a key-based remount at the parent for a clean slate;
  // this effect only covers the case where props change without a remount.
  useEffect(() => {
    dispatch({
      type: "RESET",
      profileInitialFollowing,
      profileNotificationsEnabled,
    });
  }, [profileInitialFollowing, profileNotificationsEnabled]);

  return {
    isFollowing,
    notificationsEnabled,
    isUnfollowConfirmOpen,
    canManageFollow,
    handleToggleFollow,
    handleCancelUnfollow,
    handleConfirmUnfollow,
    handleToggleNotifications,
  };
}

export default useFollowState;