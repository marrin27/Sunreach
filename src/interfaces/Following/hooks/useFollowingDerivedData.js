import { useMemo } from "react";

import { FOLLOWING_LIMITS } from "../feature-data/following.limits";
import { buildFollowingUsers } from "../model/followingPreferencesModel";

/**
 * Builds derived read models for the Following interface.
 *
 * @param {object} params
 * @param {Array<object>} params.followingUsers Repository profile records.
 * @param {object} params.profilePreferences Mutable preferences keyed by
 * profile id.
 * @returns {object} Rendered profiles, limit state, and follow counts.
 */
export default function useFollowingDerivedData({
  followingUsers = [],
  profilePreferences,
}) {
  const profiles = useMemo(
    () => buildFollowingUsers(followingUsers, profilePreferences),
    [followingUsers, profilePreferences]
  );

  const followingCount = useMemo(
    () => profiles.filter((profile) => profile.isFollowing).length,
    [profiles]
  );

  const canFollowMore = followingCount < FOLLOWING_LIMITS.maxUsers;

  return {
    profiles,
    followingCount,
    canFollowMore,
    followingLimit: FOLLOWING_LIMITS.maxUsers,
  };
}
