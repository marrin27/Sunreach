import { formatRelativeTime } from "../../../shared/utils/date";
import { normalizeProfileHandle as normalizeProfileHandleFromDataset } from "../../../shared/repositories/profile/normalizers";
import { resolveNewsedAt } from "../../../shared/repositories/utils/dateContract";

export function decorateComment(comment, currentNow) {
  return {
    ...comment,
    time: formatRelativeTime(resolveNewsedAt(comment), { now: currentNow }),
    replies: (comment.replies ?? []).map((reply) => ({
      ...reply,
      time: formatRelativeTime(resolveNewsedAt(reply), { now: currentNow }),
    })),
  };
}

export function decorateNews(news, currentNow) {
  return {
    ...news,
    time: formatRelativeTime(resolveNewsedAt(news), { now: currentNow }),
    comments: (news.comments ?? []).map((comment) =>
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
  newsCollection,
  followingProfileIndex,
  normalizeProfileHandle
) {
  const map = new Map();

  newsCollection.forEach((entry) => {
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

export function filterTimelineNews(news, activeSubscriptionId) {
  if (!activeSubscriptionId) {
    return news;
  }

  return news.filter((news) => {
    const key = news.handle ?? news.displayName ?? news.id;
    return key === activeSubscriptionId;
  });
}
