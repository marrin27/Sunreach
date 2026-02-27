import { formatNumber } from "../../../../shared/utils/date";

export function buildProfileHeaderSectionData(profile) {
  const safeProfile = profile ?? {};
  const stats = safeProfile.stats ?? {};
  const followersCount = stats.followers ?? 0;

  return {
    profileDisplayName: safeProfile.displayName ?? "este perfil",
    coverAlt: safeProfile.coverAlt ?? "Imagen de cabecera del perfil",
    avatarAlt: `Avatar de ${safeProfile.displayName ?? "perfil"}`,
    websiteHref: safeProfile.website
      ? `https://${safeProfile.website.replace(/^https?:\/\//i, "")}`
      : null,
    statsItems: [
      {
        id: "posts",
        value: formatNumber(stats.posts ?? 0),
        label: "Publicaciones",
      },
      {
        id: "following",
        value: formatNumber(stats.following ?? 0),
        label: "Siguiendo",
      },
      {
        id: "followers",
        value: formatNumber(followersCount),
        label: followersCount === 1 ? "Seguidor" : "Seguidores",
      },
      {
        id: "forums",
        value: formatNumber(stats.forumMemberships ?? 0),
        label: "Foros",
      },
    ],
  };
}
