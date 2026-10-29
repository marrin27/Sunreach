 import { listCanonicalNews } from "@/dataSource/canonicalPosts";
 import { resolveUserByHandle } from "@/features/user/repositories";

 /**
  * News history fixtures for the History repository.
  *
  * Sourced from the canonical post repository, same as `search.js`'s
  * `SEARCH_NEWS_RESULTS_DATASET`. Author identity, comments, and stats all
  * come from `adaptCanonicalPostToMockNews` — nothing hand-authored here.
  *
  * @type {Array<Object>}
  */
 export const HISTORY_NEWS_DATASET = listCanonicalNews({ limit: 3 });

/**
 * User history fixtures used by the History repository.
 *
 * @type {Array<Object>}
 */
 const HISTORY_PEOPLE_HANDLES = ["@RadioCosta", "@ob_digital", "@BilbaoVigilante"];

 export const HISTORY_PEOPLE_DATASET = HISTORY_PEOPLE_HANDLES.map((handle) => {
   const user = resolveUserByHandle(handle, { allowFallback: true });
   return {
     id: user.id,
     displayName: user.displayName,
     handle: user.handle,
     avatarUrl: user.avatarUrl,
     bio: user.bio,
   };
 });

/**
 * Handles of the canonical users featured as History aside sources.
 *
 * @type {Array<string>}
 */
const HISTORY_SOURCE_HANDLES = ["@MonitorCiudad"];

/**
 * Source history fixtures used by the History aside.
 *
 * Identity and bio always come straight from the canonical user repository —
 * no hand-authored copy, no fallback text. If a bio is empty, it stays
 * empty; that's a signal the canonical collection needs it filled in, not
 * something to paper over here.
 *
 * @type {Array<Object>}
 */
export const HISTORY_SOURCES_DATASET = HISTORY_SOURCE_HANDLES.map((handle) => {
  const user = resolveUserByHandle(handle, { allowFallback: true });

  return {
    id: user.id,
    displayName: user.displayName,
    handle: user.handle,
    avatarUrl: user.avatarUrl,
    bio: user.bio,
  };
});
