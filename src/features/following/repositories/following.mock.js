import { listCanonicalFollowingForHandle } from "@/dataSource/canonicalFollows";
import { MOCK_CURRENT_USER_HANDLE } from "@/features/user/repositories/currentUser";
import { resolveUserByHandle } from "../../user/repositories/selectors";

/**
 * User rows for the Following interface derived from canonical follows.
 *
 * Identity and bio always come from the canonical user repository — never
 * hand-authored here, and never backfilled with invented text when a bio is
 * empty, so a missing bio stays visibly missing instead of being hidden
 * behind a placeholder.
 *
 * @type {Array<Object>}
 */
export const FOLLOWING_USERS_DATASET = listCanonicalFollowingForHandle(MOCK_CURRENT_USER_HANDLE).map(
  (rawUser) => {
    const user = resolveUserByHandle(rawUser.handle, { allowFallback: true }) ?? rawUser;

    return {
      id: user.id,
      handle: user.handle,
      displayName: user.displayName,
      initials: user.initials,
      followerCount: rawUser.stats?.followers ?? 0,
      bio: user.bio ?? "",
      hasUnseenContent: Boolean(user.stats?.news && user.stats.news > 1000),
      notificationsEnabled: true,
      tags: user.tags ?? [],
    };
  }
);

/**
 * Handles suggested for the Following aside.
 *
 * @type {Array<string>}
 */
const FOLLOWING_SUGGESTION_HANDLES = ["@monitorciudad", "@salud_24h", "@agendacultural"];

/**
 * Suggested profiles for the Following aside.
 *
 * Same shape every featured-sources list in the app uses: handle,
 * displayName, initials, avatarUrl, description (= canonical bio). There is
 * no separate hand-authored "reason" field anymore — it never derived from
 * anything real and wasn't used consistently across the app, so it's gone.
 *
 * @type {Array<Object>}
 */
export const FOLLOWING_SUGGESTIONS_DATASET = FOLLOWING_SUGGESTION_HANDLES.map((handle) => {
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
