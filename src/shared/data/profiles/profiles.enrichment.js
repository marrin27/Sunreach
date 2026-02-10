// Contrato: enriquecimiento derivado para perfiles consumidos por Profile y sus resúmenes en Home, Explore, Listas y Notificaciones.

const hashToRange = (input, maxExclusive) => {
  let hash = 0;
  for (let i = 0; i < input.length; i += 1) {
    hash = (hash * 31 + input.charCodeAt(i)) >>> 0;
  }
  return maxExclusive === 0 ? 0 : hash % maxExclusive;
};

export function enrichProfilesWithForumMemberships(profileDataset = {}) {
  Object.values(profileDataset).forEach((profile) => {
    if (!profile.stats) {
      profile.stats = { following: 0, followers: 0, posts: 0, highlights: 0 };
    }

    if (typeof profile.stats.forumMemberships !== "number") {
      profile.stats.forumMemberships = hashToRange(profile.handle ?? "", 7);
    }
  });

  return profileDataset;
}
