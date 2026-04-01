import { formatNumber } from "../../../../shared/utils/numbers";

export function buildProfileHeaderData(profile, t) {
  const safeProfile = profile ?? {};
  const stats = safeProfile.stats ?? {};
  const followersCount = stats.followers ?? 0;

  return {
    profileDisplayName: safeProfile.displayName ?? t("profile.thisProfile", {}, "este perfil"),
    coverAlt: safeProfile.coverAlt ?? t("profile.coverAlt", {}, "Imagen de cabecera del perfil"),
    avatarAlt: t("profile.avatarAlt", { name: safeProfile.displayName ?? t("nav.items.profile", {}, "perfil") }, "Avatar de {{name}}"),
    websiteHref: safeProfile.website
      ? `https://${safeProfile.website.replace(/^https?:\/\//i, "")}`
      : null,
    statsItems: [
      {
        id: "news",
        value: formatNumber(stats.news ?? 0),
        label: t("profile.stats.news", {}, "Publicaciones"),
      },
      {
        id: "following",
        value: formatNumber(stats.following ?? 0),
        label: t("profile.stats.following", {}, "Siguiendo"),
      },
      {
        id: "followers",
        value: formatNumber(followersCount),
        label: followersCount === 1
          ? t("profile.stats.followerSingular", {}, "Seguidor")
          : t("profile.stats.followerPlural", {}, "Seguidores"),
      },
      {
        id: "forums",
        value: formatNumber(stats.forumMemberships ?? 0),
        label: t("profile.stats.forums", {}, "Foros"),
      },
    ],
  };
}
