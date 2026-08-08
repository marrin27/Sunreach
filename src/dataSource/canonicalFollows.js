import followsCollection from "@docs/mongodb-model/collections/follows.json";
import { canonicalUsersById, canonicalUsersByHandle, normalizeCanonicalHandle } from "./canonicalUsers";

export function listCanonicalFollowingForHandle(handle) {
  const follower = canonicalUsersByHandle.get(normalizeCanonicalHandle(handle));
  if (!follower) return [];

  return followsCollection
    .filter((follow) => follow.followerId === follower._id && follow.status === "active")
    .map((follow) => canonicalUsersById.get(follow.followingId))
    .filter(Boolean);
}