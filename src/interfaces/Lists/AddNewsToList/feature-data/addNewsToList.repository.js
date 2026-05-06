import { CURRENT_PROFILE_HANDLE } from "@/repositories/profile/currentUser";
import { buildMockNews } from "../../../../repositories/news/selectors";
import { getProfileByHandle, hydrateProfileEntry } from "../../../../repositories/profile/selectors";
import { toNewsTimestamp } from "../../../../repositories/shared/dateContract";
import { ADD_NEWS_TO_LIST_LIMITS } from "./addNewsToList.limits";

function normalizeUserTimelineNews() {
  const profile = getProfileByHandle(CURRENT_PROFILE_HANDLE);
  const timeline = Array.isArray(profile?.timeline) ? profile.timeline : [];

  return timeline.map((news) => {
    const resolvedNews = {
      ...news,
      displayName: profile?.displayName ?? news.displayName,
      handle: profile?.handle ?? news.handle,
      initials: profile?.initials ?? news.initials,
      avatarUrl: profile?.avatarUrl ?? news.avatarUrl,
    };

    return {
      ...resolvedNews,
      ...hydrateProfileEntry(resolvedNews),
    };
  });
}

function sortByEngagement(news) {
  return [...news].sort((a, b) => {
    const aScore = (a.stats?.likes ?? 0) + (a.stats?.retweets ?? 0);
    const bScore = (b.stats?.likes ?? 0) + (b.stats?.retweets ?? 0);

    return bScore - aScore;
  });
}

const hydrateNewsEntry = (news) => ({
  ...news,
  ...hydrateProfileEntry(news),
});

function sortByRecency(news) {
  return [...news].sort((a, b) => toNewsTimestamp(b) - toNewsTimestamp(a));
}

export function buildUserDefaultDataset() {
  const normalized = normalizeUserTimelineNews();

  return {
    top: { news: sortByEngagement(normalized).slice(0, ADD_NEWS_TO_LIST_LIMITS.searchResultsMaxNews) },
    recientes: { news: sortByRecency(normalized).slice(0, ADD_NEWS_TO_LIST_LIMITS.searchResultsMaxNews) },
  };
}

const algorithmicBaseNews = buildMockNews().map(hydrateNewsEntry);
const algorithmicRecentNews = sortByRecency(algorithmicBaseNews);

export const ADD_NEWS_SEARCH_DATASET = {
  top: { news: sortByEngagement(algorithmicBaseNews) },
  recientes: { news: algorithmicRecentNews },
};
