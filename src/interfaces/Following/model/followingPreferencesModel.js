/**
 * Builds initial preference state from repository-backed followed profiles.
 *
 * @param {Array<object>} profiles Followed profile seed data.
 * @returns {object} Preferences keyed by profile id.
 */
export function buildInitialProfilePreferences(profiles) {
  const initial = {};
  profiles.forEach((profile) => {
    initial[profile.id] = {
      notificationsEnabled: profile.notificationsEnabled !== false,
      isFollowing: true,
    };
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
    defaults.set(profile.id, {
      notificationsEnabled: profile.notificationsEnabled !== false,
    });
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
export function buildFollowingProfiles(profiles, preferencesById) {
  return profiles.map((profile) => {
    const preferences = preferencesById[profile.id] ?? {};
    const isFollowing = preferences.isFollowing !== false;
    const notificationsEnabled = preferences.notificationsEnabled !== false && isFollowing;

    return {
      ...profile,
      isFollowing,
      notificationsEnabled,
    };
  });
}
