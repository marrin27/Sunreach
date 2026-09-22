import { canonicalUsersByHandle, normalizeCanonicalHandle } from "@/dataSource/canonicalUsers";
import { listCanonicalNews } from "@/dataSource/canonicalFeeds";
/**
 * Handles featured with a timeline in this dataset.
 *
 * @type {Array<string>}
 */
const TIMELINE_HANDLES = [
  "@tu_redaccion",
  "@agenciaglobal",
  "@radardeportivo",
  "@bilbaovigilante",
  "@sevillamueve",
  "@radiocosta",
  "@investigacionciudadana",
  "@culturaurbana",
  "@clima_directo",
  "@tecnofiles",
  "@datahub_energy",
  "@frentevecinal",
];

/**
 * Resolves a user's timeline straight from the canonical feed collection.
 *
 * Content, stats, media, and comments (with nested replies) all come from
 * `feeds.json` / `feed_comments.json` via `listCanonicalNews`. Nothing here
 * is hand-authored — a handle with no feeds in the canonical collection gets an
 * empty timeline, not invented posts.
 *
 * @param {string} handle - User handle.
 * @returns {Array<Object>} Canonical news entries authored by that user.
 */
function getTimelineForHandle(handle) {
  const user = canonicalUsersByHandle.get(normalizeCanonicalHandle(handle));
  if (!user) return [];
  return listCanonicalNews({ authorId: user._id });
}

/**
 * User timeline fixtures keyed by normalized handle.
 *
 * @type {Record<string, Array<Object>>}
 */
export const USER_TIMELINES = Object.fromEntries(
  TIMELINE_HANDLES.map((handle) => [normalizeCanonicalHandle(handle), getTimelineForHandle(handle)])
);