/**
 * Domain access layer for Explore data.
 *
 * UI code should consume this repository instead of importing raw mock datasets,
 * because this module keeps profile-backed entities aligned with the canonical
 * profile repository.
 */
import * as exploreData from "../../../mockData/explore";
import { COMMUNITY_VOICE_BLUEPRINTS } from "../../../mockData/communityVoices";
import { getProfileByHandle } from "../../../repositories/profile/selectors";
import {
  isArrayPayload,
  isObjectPayload,
  resolveApiOrMock,
} from "../../../repositories/shared/apiRepository";

/**
 * Retrieves Explore tab definitions.
 *
 * @returns {Array<Object>} Explore tab metadata used by the Explore interface.
 */
export function getExploreTabs() {
  return exploreData.exploreTabs;
}

/**
 * Retrieves Explore tabs from the backend or mock repository.
 *
 * @returns {Promise<Array<Object>>} Explore tab records.
 */
export function listExploreTabs() {
  return resolveApiOrMock({
    path: "/explore/tabs",
    mockResolver: getExploreTabs,
    validate: isArrayPayload,
    fallbackLabel: "explore tabs",
  });
}

/**
 * Retrieves timelines keyed by Explore tab id.
 *
 * @returns {Object<string, Object>} Explore timeline dataset by tab id.
 */
export function getExploreTimelines() {
  return exploreData.exploreTimelines;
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
    fallbackLabel: "explore timelines",
  });
}

/**
 * Retrieves voice profile blueprints used by Explore.
 *
 * @returns {Array<Object>} Explore voice profile entries.
 */
export function getExploreVoiceProfiles() {
  return exploreData.exploreVoiceProfiles;
}

/**
 * Retrieves Explore voice profiles from the backend or mock repository.
 *
 * @returns {Promise<Array<Object>>} Explore voice profile entries.
 */
export function listExploreVoiceProfiles() {
  return resolveApiOrMock({
    path: "/explore/voice-profiles",
    mockResolver: getExploreVoiceProfiles,
    validate: isArrayPayload,
    fallbackLabel: "explore voice profiles",
  });
}

/**
 * Retrieves community voices hydrated from canonical profiles when possible.
 *
 * Blueprints provide display accents and ordering, while profile data provides
 * stable identity fields. This prevents Explore from inventing duplicate people.
 *
 * @returns {Array<Object>} Community voice cards with profile-backed identity data.
 */
export function getCommunityVoices() {
  return COMMUNITY_VOICE_BLUEPRINTS.map((voice, index) => {
    const profile = getProfileByHandle(voice.handle, voice) ?? voice;

    return {
      id: `voice-${index + 1}`,
      handle: profile.handle,
      name: profile.displayName,
      displayName: profile.displayName,
      initials: profile.initials,
      avatarUrl: profile.avatarUrl ?? null,
      bio: profile.bio ?? "",
      accent: voice.accent,
    };
  });
}

/**
 * Retrieves community voices from the backend or mock repository.
 *
 * @returns {Promise<Array<Object>>} Hydrated community voice entries.
 */
export function listCommunityVoices() {
  return resolveApiOrMock({
    path: "/explore/community-voices",
    mockResolver: getCommunityVoices,
    validate: isArrayPayload,
    fallbackLabel: "community voices",
  });
}

/**
 * Retrieves compact top-trend records from the personalized Explore timeline.
 *
 * @param {number} [limit=3] - Maximum number of trends to return.
 * @returns {Array<Object>} Trend records with `id`, `topic`, and compact `meta`.
 */
export function getExploreParaTiTopTrends(limit = 3) {
  const paraTiEntries =
    exploreData.exploreTimelines["for-you"]?.entries ??
    exploreData.exploreTimelines["para-ti"]?.entries ??
    [];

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
    fallbackLabel: "explore top trends",
  });
}

/**
 * Static Explore tab snapshot for consumers that do not need a function call.
 * @type {Array<Object>}
 */
export const exploreTabs = exploreData.exploreTabs;

/**
 * Static Explore timeline snapshot keyed by tab id.
 * @type {Object<string, Object>}
 */
export const exploreTimelines = exploreData.exploreTimelines;

/**
 * Static Explore voice profile snapshot.
 * @type {Array<Object>}
 */
export const exploreVoiceProfiles = exploreData.exploreVoiceProfiles;

/**
 * Static hydrated community voice snapshot.
 * @type {Array<Object>}
 */
export const communityVoices = getCommunityVoices();
