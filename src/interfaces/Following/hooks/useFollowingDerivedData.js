import { useMemo } from "react";

import { FOLLOWING_LIMITS } from "../feature-data/following.limits";
import { FOLLOWING_PROFILES } from "../../../features/following/repositories/followingRepository";
import { getExploreParaTiTopTrends } from "../../../features/explore/repositories/explore.repository";
import {
  buildFollowingProfiles,
  buildInitialProfilePreferences,
  buildProfileDefaults,
} from "../model/followingPreferencesModel";

/**
 * Builds derived read models for the Following interface.
 *
 * @param {object} params
 * @param {Array<object>} params.followingProfiles Repository profile records.
 * @param {object} params.profilePreferences Mutable preferences keyed by
 * profile id.
 * @returns {object} Profile defaults, rendered profiles, limit state, and aside
 * trends.
 */
export default function useFollowingDerivedData({
  followingProfiles = FOLLOWING_PROFILES,
  profilePreferences,
}) {
  const topExploreTrends = useMemo(() => getExploreParaTiTopTrends(), []);
  const profileDefaults = useMemo(
    () => buildProfileDefaults(followingProfiles),
    [followingProfiles]
  );

  const initialProfilePreferences = useMemo(
    () => buildInitialProfilePreferences(followingProfiles),
    [followingProfiles]
  );

  const profiles = useMemo(
    () => buildFollowingProfiles(followingProfiles, profilePreferences),
    [followingProfiles, profilePreferences]
  );

  const followingCount = useMemo(
    () => profiles.filter((profile) => profile.isFollowing).length,
    [profiles]
  );

  const canFollowMore = followingCount < FOLLOWING_LIMITS.maxProfiles;

  return {
    initialProfilePreferences,
    profileDefaults,
    profiles,
    followingCount,
    canFollowMore,
    topExploreTrends,
    followingLimit: FOLLOWING_LIMITS.maxProfiles,
  };
}
