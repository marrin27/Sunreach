/**
 * Utilidades puras de transformación para Following.
 * Consolidadas desde followingController.js (raíz).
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

export function buildProfileDefaults(profiles) {
  const defaults = new Map();
  profiles.forEach((profile) => {
    defaults.set(profile.id, {
      notificationsEnabled: profile.notificationsEnabled !== false,
    });
  });
  return defaults;
}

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
