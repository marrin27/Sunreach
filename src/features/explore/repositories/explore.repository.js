/**
 * Domain access layer for Explore data.
 *
 * UI code should consume this repository instead of importing raw mock datasets,
 * because this module keeps user-backed entities aligned with the canonical
 * user repository.
 */
import { exploreTimelines as exploreTimelinesSource } from "./explore.timelines";
import { COMMUNITY_VOICE_BLUEPRINTS } from "./explore.communityVoices";
import { resolveUserByHandle } from "../../user/repositories/selectors";
import { createEmptyExploreTimelines } from "../model/exploreTabs";
import http, { isMockApiMode } from "@/api/httpClient";

const EXPLORE_DOMAIN = "explore";
const EXPLORE_TIMELINES_LIMIT = 50;

/**
 * Empty timelines with one empty entry list per tab, used as the initial
 * state while the real timelines load.
 *
 * @type {Record<string, { entries: Array<Object> }>}
 */
export const EMPTY_EXPLORE_TIMELINES = createEmptyExploreTimelines();

/**
 * Maps a backend trend to the Explore UI trend shape.
 *
 * `voices` are compact profiles resolved by the backend.
 *
 * @param {Object} trend - Trend returned by the backend.
 * @returns {Object} Trend with `id`, `topic`, `activity`, mentions and voices.
 */
function adaptApiTrendToUiTrend(trend = {}) {
  return {
    id: String(trend._id ?? trend.id ?? ""),
    topic: trend.topic ?? "",
    description: trend.description ?? "",
    media: trend.media ?? undefined,
    mediaAlt: trend.mediaAlt ?? undefined,
    activity: trend.activityLabel ?? null,
    mentionsCount: trend.mentionsCount ?? undefined,
    mentionsUnit: trend.mentionsUnit ?? "mentions",
    voices: Array.isArray(trend.voices) ? trend.voices : [],
  };
}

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
 * In real mode it calls `GET /explore/timelines` and groups the trends by tab.
 *
 * @returns {Promise<Object<string, Object>>} Explore timelines by tab id.
 */
export async function listExploreTimelines() {
  if (isMockApiMode(EXPLORE_DOMAIN)) {
    return getExploreTimelines();
  }

  const payload = await http.get(`/explore/timelines?limit=${EXPLORE_TIMELINES_LIMIT}`);
  if (!Array.isArray(payload?.items)) {
    throw new Error("Invalid explore timelines response");
  }

  const timelines = createEmptyExploreTimelines();

  payload.items.forEach((trend) => {
    const tabId = trend.tabId;
    if (!timelines[tabId]) {
      timelines[tabId] = { entries: [] };
    }
    timelines[tabId].entries.push(adaptApiTrendToUiTrend(trend));
  });

  return timelines;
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
 * Retrieves community voices from the local repository.
 *
 * The backend has no community-voices endpoint, so in real API mode this
 * resolves to an empty list and the UI renders the section without items
 * instead of showing mock people.
 *
 * @returns {Promise<Array<Object>>} Hydrated community voice entries.
 */
export function listCommunityVoices() {
  if (isMockApiMode(EXPLORE_DOMAIN)) {
    return Promise.resolve(getCommunityVoices());
  }

  return Promise.resolve([]);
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
export async function listExploreParaTiTopTrends(limit = 3) {
  if (isMockApiMode(EXPLORE_DOMAIN)) {
    return getExploreParaTiTopTrends(limit);
  }

  const payload = await http.get(`/explore/top-trends?limit=${encodeURIComponent(limit)}`);
  if (!Array.isArray(payload?.items)) {
    throw new Error("Invalid top trends response");
  }

  return payload.items.map((trend) => ({
    id: String(trend._id ?? trend.id ?? ""),
    topic: trend.topic ?? "",
    meta: trend.activityLabel ?? trend.description ?? "",
  }));
}

/**
 * Static mock timelines snapshot.
 *
 * @type {Record<string, { entries: Array<Object> }>}
 */
export const exploreTimelines = exploreTimelinesSource;
