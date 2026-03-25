import { CURRENT_PROFILE_HANDLE } from "../../../shared/domain/profiles";
import { getProfileByHandle, hydrateProfileEntry } from "../../../shared/repositories/profile/selectors";
import { buildMockPosts } from "../../../shared/repositories/post/selectors";
import { LIMITS } from "../../../shared/constants/constants";

export const addNewsTabs = [
  { id: "top", label: "Top" },
  { id: "recientes", label: "Recientes" },
];

function normalizeUserTimelinePosts() {
  const profile = getProfileByHandle(CURRENT_PROFILE_HANDLE);
  const timeline = Array.isArray(profile?.timeline) ? profile.timeline : [];

  return timeline.map((post) => {
    const resolvedPost = {
      ...post,
      displayName: profile?.displayName ?? post.displayName,
      handle: profile?.handle ?? post.handle,
      initials: profile?.initials ?? post.initials,
      avatarUrl: profile?.avatarUrl ?? post.avatarUrl,
    };

    return {
      ...resolvedPost,
      ...hydrateProfileEntry(resolvedPost),
    };
  });
}

function sortByEngagement(posts) {
  return [...posts].sort((a, b) => {
    const aScore = (a.stats?.likes ?? 0) + (a.stats?.retweets ?? 0);
    const bScore = (b.stats?.likes ?? 0) + (b.stats?.retweets ?? 0);

    return bScore - aScore;
  });
}

const hydratePostEntry = (post) => ({
  ...post,
  ...hydrateProfileEntry(post),
});

function sortByRecency(posts) {
  return [...posts].sort(
    (a, b) => new Date(b.postedAt ?? 0) - new Date(a.postedAt ?? 0)
  );
}

export function buildUserDefaultDataset() {
  const normalized = normalizeUserTimelinePosts();

  return {
    top: { posts: sortByEngagement(normalized).slice(0, LIMITS.searchResultsMaxPosts) },
    recientes: { posts: sortByRecency(normalized).slice(0, LIMITS.searchResultsMaxPosts) },
  };
}

const algorithmicBasePosts = buildMockPosts().map(hydratePostEntry);
const algorithmicRecentPosts = sortByRecency(algorithmicBasePosts);

export const addNewsSearchDataset = {
  top: { posts: sortByEngagement(algorithmicBasePosts) },
  recientes: { posts: algorithmicRecentPosts },
};
