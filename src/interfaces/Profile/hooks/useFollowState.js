import { useCallback, useEffect, useRef, useState } from "react";

/**
 * Hook para gestionar el estado de seguir/notificaciones de un
 * único perfil. Usado exclusivamente por Profile.
 *
 * Scope: Exclusivo de Profile. Reubicado desde shared/ por ser monocliente.
 */
export function useFollowState(profileInitialFollowing = false, profileNotificationsEnabled = false) {
  const [isFollowing, setIsFollowing] = useState(profileInitialFollowing);
  const [notificationsEnabled, setNotificationsEnabled] = useState(profileNotificationsEnabled);
  const notificationsPreferenceRef = useRef(profileNotificationsEnabled);
  const [isUnfollowConfirmOpen, setIsUnfollowConfirmOpen] = useState(false);

  const handleToggleFollow = useCallback(() => {
    if (isFollowing) {
      setIsUnfollowConfirmOpen(true);
      return;
    }

    setIsFollowing(true);
    setNotificationsEnabled(notificationsPreferenceRef.current ?? true);
  }, [isFollowing]);

  const handleCancelUnfollow = useCallback(() => {
    setIsUnfollowConfirmOpen(false);
  }, []);

  const handleConfirmUnfollow = useCallback(() => {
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
