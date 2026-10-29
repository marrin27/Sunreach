/**
 * Domain access layer for Explore data.
 *
 * UI code should consume this repository instead of importing raw mock datasets,
 * because this module keeps user-backed entities aligned with the canonical
 * user repository.
 */
import { exploreTimelines as exploreTimelinesSource } from "./explore.timelines";
import { COMMUNITY_VOICE_BLUEPRINTS } from "./explore.communityVoices";import { resolveUserByHandle } from "../../user/repositories/selectors";
import {
  isArrayPayload,
  isObjectPayload,
  resolveApiOrMock,
} from "@/api/apiRepository";

export const exploreVoiceUsers = new Proxy(
  {},
  {
    get: (_target, handle) => (typeof handle === "string" ? resolveUserByHandle(handle, { allowFallback: true }) : undefined),
  }
);

/**
 * Retrieves timelines keyed by Explore tab id.
 *
 * @returns {Object<string, Object>} Explore timeline dataset by tab id.
 */
export function getExploreTimelines() {
  return exploreTimelinesSource;
}

/**
 * Retrieves Explore timelines from the backend or mock repository.
 *
 * @returns {Promise<Object<string, Object>>} Explore timelines by tab id.
 */
export function listExploreTimelines() {
  return resolveApiOrMock({
    path: "/explore/timelines",
    mockResolver: getExploreTimelines,
    validate: isObjectPayload,
    domain: "explore",
  });
}


/**
 * Retrieves community voices hydrated from canonical users when possible.
 *
 * Blueprints provide display colors and ordering, while user data provides
 * stable identity fields. This prevents Explore from inventing duplicate people.
 *
 * @returns {Array<Object>} Community voice cards with user-backed identity data.
 */
export function getCommunityVoices() {
  return COMMUNITY_VOICE_BLUEPRINTS.map((voice, index) => {
    const user = resolveUserByHandle(voice.handle, { allowFallback: true, fallbackUser: voice }) ?? voice;

    return {
      id: `voice-${index + 1}`,
      handle: user.handle,
      name: user.displayName,
      displayName: user.displayName,
      initials: user.initials,
      avatarUrl: user.avatarUrl ?? null,
      bio: user.bio ?? "",
    };
  });
}

/**
 * Retrieves community voices from the backend or mock repository.
 *
 * The /explore/community-voices endpoint does not exist on the backend,
 * so this function always resolves from local mock data regardless of
 * API mode.
 *
 * @returns {Promise<Array<Object>>} Hydrated community voice entries.
 */
export function listCommunityVoices() {
  return Promise.resolve(getCommunityVoices());
}

/**
 * Retrieves compact top-trend records from the personalized Explore timeline.
 *
 * @param {number} [limit=3] - Maximum number of trends to return.
 * @returns {Array<Object>} Trend records with `id`, `topic`, and compact `meta`.
 */
export function getExploreParaTiTopTrends(limit = 3) {
  const paraTiEntries =
    exploreTimelinesSource["for-you"]?.entries ?? [];

  return paraTiEntries.slice(0, limit).map((trend) => ({
    id: trend.id,
    topic: trend.topic,
    meta: trend.activity ?? trend.description ?? "",
  }));
}

/**
 * Retrieves compact Explore trends from the backend or mock repository.
 *
 * @param {number} [limit=3] Maximum number of trends to return.
 * @returns {Promise<Array<Object>>} Compact trend records.
 */
export function listExploreParaTiTopTrends(limit = 3) {
  return resolveApiOrMock({
    path: `/explore/top-trends?limit=${encodeURIComponent(limit)}`,
    mockResolver: () => getExploreParaTiTopTrends(limit),
    validate: isArrayPayload,
    domain: "explore",
  });
}

export const exploreTimelines = exploreTimelinesSource;

/**
 * Static hydrated community voice snapshot.
 * @type {Array<Object>}
 */
export const communityVoices = getCommunityVoices();
