const DEFAULT_NOTIFICATIONS_ENABLED = true;

/**
 * Builds the canonical follow preference for a profile.
 *
 * Every preference is a complete boolean pair, so consumers never have to
 * interpret an `undefined` value.
 *
 * @param {object} [profile] Profile record used to read the seeded
 * notification setting.
 * @returns {{ isFollowing: boolean, notificationsEnabled: boolean }} Default
 * follow preference.
 */
export function defaultFollowPreference(profile) {
  return {
    isFollowing: true,
    notificationsEnabled:
      profile?.notificationsEnabled === undefined
        ? DEFAULT_NOTIFICATIONS_ENABLED
        : Boolean(profile.notificationsEnabled),
  };
}

/**
 * Builds initial preference state from repository-backed followed profiles.
 *
 * @param {Array<object>} profiles Followed profile seed data.
 * @returns {object} Preferences keyed by profile id.
 */
export function buildInitialProfilePreferences(profiles) {
  const initial = {};
  profiles.forEach((profile) => {
    initial[profile.id] = defaultFollowPreference(profile);
  });
  return initial;
}

/**
 * Captures immutable default preferences for each profile.
 *
 * @param {Array<object>} profiles Followed profile seed data.
 * @returns {Map<string, object>} Default preferences keyed by profile id.
 */
export function buildProfileDefaults(profiles) {
  const defaults = new Map();
  profiles.forEach((profile) => {
    defaults.set(profile.id, defaultFollowPreference(profile));
  });
  return defaults;
}

/**
 * Merges mutable preferences into followed profile data for rendering.
 *
 * @param {Array<object>} profiles Followed profile seed data.
 * @param {object} preferencesById Preferences keyed by profile id.
 * @returns {Array<object>} Profiles decorated with follow and notification
 * state.
 */
export function buildFollowingUsers(profiles, preferencesById) {
  return profiles.map((profile) => {
    const preferences = preferencesById?.[profile.id] ?? defaultFollowPreference(profile);
    const isFollowing = preferences.isFollowing;
    const notificationsEnabled = preferences.notificationsEnabled && isFollowing;

    return {
      ...profile,
      isFollowing,
      notificationsEnabled,
    };
  });
}
