import { USER_CORE_DATASET } from "./user.core";
import { USER_TIMELINES } from "./user.timeline";
import { USER_RECOMMENDATIONS } from "./user.recommendations";

/**
 * Fully hydrated user dataset keyed by handle.
 *
 * @type {Record<string, Object>}
 */
export const USER_DATASET = Object.fromEntries(
  Object.entries(USER_CORE_DATASET).map(([handle, coreUser]) => {
    const timeline = USER_TIMELINES[handle] ?? [];
    const recommendationData = USER_RECOMMENDATIONS[handle] ?? {};

    return [
      handle,
      {
        ...coreUser,
        timeline,
        mutualConnections: recommendationData.mutualConnections ?? [],
        recommendedUsers: recommendationData.recommendedUsers ?? [],
      },
    ];
  })
);

/**
 * Current authenticated user handle for mock sessions.
 *
 * @type {string}
 */
export const CURRENT_USER_HANDLE = "tu_redaccion";
