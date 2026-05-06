import { useMemo } from "react";

import { FOLLOWING_LIMITS } from "../feature-data/following.limits";
import { FOLLOWING_PROFILES } from "../../../features/following/repositories/followingRepository";
import { getExploreParaTiTopTrends } from "../../../features/explore/repositories/exploreRepository";
import {
  buildFollowingProfiles,
  buildInitialProfilePreferences,
  buildProfileDefaults,
} from "../model/followingPreferencesModel";

/**
 * Builds derived read models for the Following interface.
 *
 * @param {object} params
 * @param {object} params.profilePreferences Mutable preferences keyed by
 * profile id.
 * @returns {object} Profile defaults, rendered profiles, limit state, and aside
 * trends.
 */
export default function useFollowingDerivedData({ profilePreferences }) {
  const topExploreTrends = useMemo(() => getExploreParaTiTopTrends(), []);
  const profileDefaults = useMemo(() => buildProfileDefaults(FOLLOWING_PROFILES), []);

  const initialProfilePreferences = useMemo(
    () => buildInitialProfilePreferences(FOLLOWING_PROFILES),
    []
  );

  const profiles = useMemo(
    () => buildFollowingProfiles(FOLLOWING_PROFILES, profilePreferences),
    [profilePreferences]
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
