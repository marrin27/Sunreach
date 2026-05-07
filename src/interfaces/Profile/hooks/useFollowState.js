import { useCallback, useEffect, useRef, useState } from "react";

/**
 * Manages follow and notification state for a single Profile page.
 *
 * Notifications remember their last enabled value while the user is following.
 * Unfollowing disables notifications but stores the preference so following the
 * same profile again can restore it.
 *
 * @param {boolean} [profileInitialFollowing=false] - Initial follow state.
 * @param {boolean} [profileNotificationsEnabled=false] - Initial notifications state.
 * @returns {Object} Follow state, notification state, confirmation state, and handlers.
 */
export function useFollowState(profileInitialFollowing = false, profileNotificationsEnabled = false) {
  const [isFollowing, setIsFollowing] = useState(profileInitialFollowing);
  const [notificationsEnabled, setNotificationsEnabled] = useState(profileNotificationsEnabled);
  const notificationsPreferenceRef = useRef(profileNotificationsEnabled);
  const [isUnfollowConfirmOpen, setIsUnfollowConfirmOpen] = useState(false);

  const handleToggleFollow = useCallback(() => {
    if (isFollowing) {
      // Existing follows require confirmation because the action also disables
      // profile notifications and changes Home/Following surfaces.
      setIsUnfollowConfirmOpen(true);
      return;
    }

    setIsFollowing(true);
    // Restore the last known notification preference instead of always enabling
    // notifications for a profile the user previously unfollowed.
    setNotificationsEnabled(notificationsPreferenceRef.current ?? true);
  }, [isFollowing]);

  const handleCancelUnfollow = useCallback(() => {
    setIsUnfollowConfirmOpen(false);
  }, []);

  const handleConfirmUnfollow = useCallback(() => {
    // Store the current notification preference before disabling it, allowing a
    // future follow action to recover the user's previous choice.
    notificationsPreferenceRef.current = notificationsEnabled;
    setIsFollowing(false);
    setNotificationsEnabled(false);
    setIsUnfollowConfirmOpen(false);
  }, [notificationsEnabled]);

  const handleToggleNotifications = useCallback(() => {
    if (!isFollowing) return;
    setNotificationsEnabled((prev) => !prev);
  }, [isFollowing]);

  useEffect(() => {
    if (isFollowing) {
      notificationsPreferenceRef.current = notificationsEnabled;
    }
  }, [isFollowing, notificationsEnabled]);

  useEffect(() => {
    notificationsPreferenceRef.current = profileNotificationsEnabled;
  }, [profileNotificationsEnabled]);

  useEffect(() => {
    setIsFollowing(profileInitialFollowing);
  }, [profileInitialFollowing]);

  useEffect(() => {
    setNotificationsEnabled(profileNotificationsEnabled);
  }, [profileNotificationsEnabled]);

  useEffect(() => {
    if (!isUnfollowConfirmOpen) return undefined;
    const handler = (e) => {
      if (e.key === "Escape") setIsUnfollowConfirmOpen(false);
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [isUnfollowConfirmOpen]);

  return {
    isFollowing,
    notificationsEnabled,
    isUnfollowConfirmOpen,
    handleToggleFollow,
    handleCancelUnfollow,
    handleConfirmUnfollow,
    handleToggleNotifications,
  };
}
