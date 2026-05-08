import { PROFILE_CORE_DATASET } from "./core";
import { PROFILE_TIMELINES } from "./timeline";
import { PROFILE_RECOMMENDATIONS } from "./recommendations";

/**
 * Fully hydrated profile dataset keyed by handle.
 *
 * @type {Record<string, Object>}
 */
export const PROFILE_DATASET = Object.fromEntries(
  Object.entries(PROFILE_CORE_DATASET).map(([handle, coreProfile]) => {
    const timeline = PROFILE_TIMELINES[handle] ?? [];
    const recommendationData = PROFILE_RECOMMENDATIONS[handle] ?? {};

    return [
      handle,
      {
        ...coreProfile,
        timeline,
        mutualConnections: recommendationData.mutualConnections ?? [],
        recommendedProfiles: recommendationData.recommendedProfiles ?? [],
      },
    ];
  })
);

/**
 * Current authenticated profile handle for mock sessions.
 *
 * @type {string}
 */
export const CURRENT_PROFILE_HANDLE = "@tu_redaccion";
