import { useMemo } from "react";

import { FOLLOWING_LIMITS } from "../feature-data/following.limits";
import { FOLLOWING_USERS } from "../../../features/following/repositories/followingRepository";
import { getExploreParaTiTopTrends } from "../../../features/explore/repositories/explore.repository";
import {
  buildFollowingUsers,
  buildInitialProfilePreferences,
  buildProfileDefaults,
} from "../model/followingPreferencesModel";

/**
 * Builds derived read models for the Following interface.
 *
 * @param {object} params
 * @param {Array<object>} params.followingUsers Repository profile records.
 * @param {object} params.profilePreferences Mutable preferences keyed by
 * profile id.
 * @returns {object} Profile defaults, rendered profiles, limit state, and aside
 * trends.
 */
export default function useFollowingDerivedData({
  followingUsers = FOLLOWING_USERS,
  profilePreferences,
}) {
  const topExploreTrends = useMemo(() => getExploreParaTiTopTrends(), []);
  const profileDefaults = useMemo(
    () => buildProfileDefaults(followingUsers),
    [followingUsers]
  );

  const initialProfilePreferences = useMemo(
    () => buildInitialProfilePreferences(followingUsers),
    [followingUsers]
  );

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
    initialProfilePreferences,
    profileDefaults,
    profiles,
    followingCount,
    canFollowMore,
    topExploreTrends,
    followingLimit: FOLLOWING_LIMITS.maxUsers,
  };
}
