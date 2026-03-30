import { useMemo } from "react";

import { LIMITS } from "../../../shared/constants/constants";
import { FOLLOWING_PROFILES } from "../../../shared/repositories/followingRepository";
import { getExploreParaTiTopTrends } from "../../../shared/repositories/exploreRepository";
import {
  buildFollowingProfiles,
  buildInitialProfilePreferences,
  buildProfileDefaults,
} from "../feature-data/following.repository";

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

  const canFollowMore = followingCount < LIMITS.followingMaxProfiles;

  return {
    initialProfilePreferences,
    profileDefaults,
    profiles,
    followingCount,
    canFollowMore,
    topExploreTrends,
    followingLimit: LIMITS.followingMaxProfiles,
  };
}
