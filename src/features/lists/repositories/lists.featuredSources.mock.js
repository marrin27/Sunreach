import { resolveUserByHandle } from "@/features/user/repositories";

/**
 * Handles of the canonical users featured in list-related asides.
 *
 * @type {Array<string>}
 */
const FEATURED_SOURCE_HANDLES = ["@monitorciudad", "@agendacultural", "@datapublica"];

/**
 * Featured source handles and metadata for list-related asides.
 *
 * Identity and bio always come straight from the canonical user repository —
 * no hand-authored copy, no fallback text. If a bio is empty, it stays
 * empty; that's a signal the canonical collection needs it filled in, not
 * something to paper over here.
 *
 * @type {Array<Object>}
 */
export const LISTS_FEATURED_SOURCES_DATASET = FEATURED_SOURCE_HANDLES.map((handle) => {
  const user = resolveUserByHandle(handle, { allowFallback: true });

  return {
    id: user.id,
    handle: user.handle,
    displayName: user.displayName,
    initials: user.initials,
    avatarUrl: user.avatarUrl,
    bio: user.bio,
  };
});
