import { formatNumber } from "../../../../shared/utils/numbers";

const JOINED_MONTH_INDEX = {
  enero: 0,
  febrero: 1,
  marzo: 2,
  abril: 3,
  mayo: 4,
  junio: 5,
  julio: 6,
  agosto: 7,
  septiembre: 8,
  setiembre: 8,
  octubre: 9,
  noviembre: 10,
  diciembre: 11,
};

function formatJoinedLabel(joined, t) {
  const text = String(joined ?? "").trim();
  if (!text) return "";
  const match = text.match(/(?:Se unió en|Unida en)\s+([a-záéíóúñ]+)\s+de\s+(\d{4})/i);
  if (!match) return text;
  const month = match[1].toLowerCase();
  const year = Number(match[2]);
  const monthIndex = JOINED_MONTH_INDEX[month];
  if (!Number.isInteger(monthIndex) || Number.isNaN(year)) return text;
  const monthLabel = t(`months.${monthIndex}`, {}, match[1]);
  return t("profile.joinedOn", { month: monthLabel, year }, "Se unió en {{month}} de {{year}}");
}

export function buildProfileHeaderData(profile, t) {
  const safeProfile = profile ?? {};
  const stats = safeProfile.stats ?? {};
  const followersCount = stats.followers ?? 0;

  return {
    profileDisplayName: safeProfile.displayName ?? t("profile.thisProfile", {}, "este perfil"),
    coverAlt: safeProfile.coverAlt ?? t("profile.coverAlt", {}, "Imagen de cabecera del perfil"),
    avatarAlt: t("profile.avatarAlt", { name: safeProfile.displayName ?? t("nav.items.profile", {}, "perfil") }, "Avatar de {{name}}"),
    joinedLabel: formatJoinedLabel(safeProfile.joined, t),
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
