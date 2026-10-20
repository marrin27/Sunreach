import { useCallback, useMemo, useRef, useState } from "react";

import {
  TRANSIENT_FEEDBACK_DURATION_MS,
  useTransientFeedback,
} from "./useTransientFeedback";
import {
  buildInitialProfilePreferences,
  buildProfileDefaults,
  defaultFollowPreference,
} from "../model/followingPreferencesModel";

/**
 * Owns follow preferences and the transient feedback they trigger.
 *
 * The hook is the single writer for follow state: every mutation goes through
 * it, so notification rules and feedback stay consistent. Read helpers use a
 * ref mirror of the state so their identity stays stable across updates.
 *
 * @param {object} params
 * @param {Array<object>} params.followingUsers Repository profile records used
 * to seed preferences and to derive per-profile defaults.
 * @returns {object} Preferences, defaults, mutation handlers, and feedback
 * state.
 */
export default function useFollowingPreferences({ followingUsers = [] } = {}) {
  const [profilePreferences, setProfilePreferences] = useState(() =>
    buildInitialProfilePreferences(followingUsers)
  );

  const profileDefaults = useMemo(
    () => buildProfileDefaults(followingUsers),
    [followingUsers]
  );

  const preferencesRef = useRef(profilePreferences);
  preferencesRef.current = profilePreferences;

  const { hasFeedback, triggerFeedback } = useTransientFeedback({
    durationMs: TRANSIENT_FEEDBACK_DURATION_MS,
  });

  const resolvePreferences = useCallback(
    (userId) =>
      preferencesRef.current[userId] ??
      profileDefaults.get(userId) ??
      defaultFollowPreference(),
    [profileDefaults]
  );

  const isFollowing = useCallback(
    (userId) => resolvePreferences(userId).isFollowing,
    [resolvePreferences]
  );

  const seedPreferences = useCallback((profiles) => {
    setProfilePreferences(buildInitialProfilePreferences(profiles ?? []));
  }, []);

  const setFollowingState = useCallback(
    (userId, nextIsFollowing) => {
      if (!userId) {
        return;
      }

      setProfilePreferences((previous) => {
        const current = previous[userId] ?? {};
        const defaults = profileDefaults.get(userId) ?? defaultFollowPreference();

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
    [profileDefaults, triggerFeedback]
  );

  const toggleNotifications = useCallback(
    (userId) => {
      if (!userId) {
        return;
      }

      let changed = false;
      setProfilePreferences((previous) => {
        const current =
          previous[userId] ??
          profileDefaults.get(userId) ??
          defaultFollowPreference();
        if (current.isFollowing === false) {
          return previous;
        }

        const nextNotificationsEnabled = !current.notificationsEnabled;
        changed = true;
        return {
          ...previous,
          [userId]: {
            ...current,
            notificationsEnabled: nextNotificationsEnabled,
          },
        };
      });

      if (changed) {
        triggerFeedback(userId, "notifications");
      }
    },
    [profileDefaults, triggerFeedback]
  );

  return {
    profilePreferences,
    profileDefaults,
    seedPreferences,
    setFollowingState,
    toggleNotifications,
    isFollowing,
    hasFeedback,
  };
}
