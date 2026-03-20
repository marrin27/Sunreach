import { formatRelativeTime } from "../../../shared/utils/date";
import { normalizeProfileHandle as normalizeProfileHandleFromDataset } from "../../../shared/data/repositories/profileRepository";

export function decorateComment(comment, currentNow) {
  return {
    ...comment,
    time: formatRelativeTime(comment.postedAt, { now: currentNow }),
    replies: (comment.replies ?? []).map((reply) => ({
      ...reply,
      time: formatRelativeTime(reply.postedAt, { now: currentNow }),
    })),
  };
}

export function decoratePost(post, currentNow) {
  return {
    ...post,
    time: formatRelativeTime(post.postedAt, { now: currentNow }),
    comments: (post.comments ?? []).map((comment) =>
      decorateComment(comment, currentNow)
    ),
  };
}

export function buildFollowingProfileIndex(followingProfiles) {
  const index = new Map();

  followingProfiles.forEach((profile) => {
    if (profile.handle) {
      index.set(
        normalizeProfileHandleFromDataset(profile.handle, profile.id),
        profile
      );
    }

    index.set(profile.id, profile);

    if (profile.displayName) {
      index.set(profile.displayName.toLowerCase(), profile);
    }
  });

  return index;
}

export function buildSubscriptions(
  postCollection,
  followingProfileIndex,
  normalizeProfileHandle
) {
  const map = new Map();

  postCollection.forEach((entry) => {
    const key = entry.handle ?? entry.displayName ?? entry.id;
    if (!key || map.has(key)) {
      return;
    }

    const initials = entry.initials
      ? entry.initials
      : (entry.displayName ?? entry.handle ?? "Cuenta")
          .replace("@", "")
          .slice(0, 2)
          .toUpperCase();

    const normalizedHandle = entry.handle
      ? normalizeProfileHandle(entry.handle, entry.id)
      : null;

    const datasetProfile =
      (normalizedHandle && followingProfileIndex.get(normalizedHandle)) ||
      followingProfileIndex.get(entry.id) ||
      (entry.displayName
        ? followingProfileIndex.get(entry.displayName.toLowerCase())
        : null);

    map.set(key, {
      id: key,
      displayName: entry.displayName ?? entry.handle ?? "Cuenta",
      handle: entry.handle ?? null,
      initials,
      hasUnseenContent: datasetProfile?.hasUnseenContent ?? false,
      avatarColor: datasetProfile?.avatarColor ?? undefined,
    });
  });

  return Array.from(map.values());
}

export function filterTimelinePosts(posts, activeSubscriptionId) {
  if (!activeSubscriptionId) {
    return posts;
  }

  return posts.filter((post) => {
    const key = post.handle ?? post.displayName ?? post.id;
    return key === activeSubscriptionId;
  });
}
