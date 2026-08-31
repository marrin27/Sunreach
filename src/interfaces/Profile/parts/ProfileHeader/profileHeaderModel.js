import { formatNumber } from "@/utils/numbers";

/**
 * Spanish month names accepted by legacy `joined` profile strings.
 *
 * IMPORTANT: These keys must remain in Spanish because they parse existing
 * stored data that uses Spanish month names. Do not translate.
 *
 * @type {Object<string, number>}
 */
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

/**
 * Converts stored joined text into a localized display label.
 *
 * Existing mock profiles store `joined` as display text, so this parser preserves
 * unknown formats while localizing known month/year strings.
 *
 * @param {string} joined - Raw joined label from the profile entity.
 * @param {Function} t - Translation function.
 * @returns {string} Localized joined label or original text.
 */
function formatJoinedLabel(joined, t) {
  const text = String(joined ?? "").trim();
  if (!text) return "";
  const match = text.match(/(?:Joined in)\s+([a-záéíóúñ]+)\s+(\d{4})/i);  if (!match) return text;
  const month = match[1].toLowerCase();
  const year = Number(match[2]);
  const monthIndex = JOINED_MONTH_INDEX[month];
  if (!Number.isInteger(monthIndex) || Number.isNaN(year)) return text;
  const monthLabel = t(`months.${monthIndex}`, {}, match[1]);
  return t("profile.joinedOn", { month: monthLabel, year }, "Joined in {{month}} {{year}}");
}

/**
 * Builds normalized display data for the profile header.
 *
 * @param {Object} profile - Profile entity.
 * @param {Function} t - Translation function.
 * @returns {Object} Header labels, hrefs, alt text, and stats items.
 */
export function buildProfileHeaderData(profile, t) {
  const safeProfile = profile ?? {};
  const stats = safeProfile.stats ?? {};
  const followersCount = stats.followers ?? 0;
  const forumMembershipsCount = formatNumber(stats.forumMemberships ?? 0);
  const forumMembershipsLabel = t(
    stats.forumMemberships === 1
      ? "profile.stats.forumsMembershipSingular"
      : "profile.stats.forumsMembershipPlural",
    { count: forumMembershipsCount },
    "en {{count}} forums"
  );
  const [forumMembershipsLabelPrefix = "", forumMembershipsLabelSuffix = ""] =
    forumMembershipsLabel.split(forumMembershipsCount);

  const notSpecifiedLabel = t("profile.notSpecified", {}, "Not specified");
  const hasBio = Boolean(String(safeProfile.bio ?? "").trim());
  const hasLocation = Boolean(String(safeProfile.location ?? "").trim());
  const hasWebsite = Boolean(String(safeProfile.website ?? "").trim());
  const hasEmail = Boolean(String(safeProfile.email ?? "").trim());
  const joinedText = formatJoinedLabel(safeProfile.joined, t);

  return {
    profileDisplayName: safeProfile.displayName ?? t("profile.thisProfile", {}, "This profile"),
    coverAlt: safeProfile.coverAlt ?? t("profile.coverAlt", {}, "Profile cover image"),
    avatarAlt: t("profile.avatarAlt", { name: safeProfile.displayName ?? t("nav.items.profile", {}, "profile") }, "Avatar from {{name}}"),
    bio: hasBio ? safeProfile.bio : notSpecifiedLabel,
    location: hasLocation ? safeProfile.location : notSpecifiedLabel,
    hasWebsite,
    websiteLabel: hasWebsite ? safeProfile.website : notSpecifiedLabel,
    websiteHref: hasWebsite
      ? `https://${safeProfile.website.replace(/^https?:\/\//i, "")}`
      : null,
    hasEmail,
    emailLabel: hasEmail ? safeProfile.email : notSpecifiedLabel,
    joinedLabel: joinedText || notSpecifiedLabel,
    statsItems: [
      {
        id: "news",
        value: formatNumber(stats.news ?? 0),
        label: t("profile.stats.news", {}, "Posts"),
      },
      {
        id: "following",
        value: formatNumber(stats.following ?? 0),
        label: t("profile.stats.following", {}, "Following"),
      },
      {
        id: "followers",
        value: formatNumber(followersCount),
        label: followersCount === 1
          ? t("profile.stats.followerSingular", {}, "Follower")
          : t("profile.stats.followerPlural", {}, "Followers"),
      },
      {
        id: "forums",
        value: null,
        label: forumMembershipsLabel,
        emphasizedValue: forumMembershipsCount,
        labelPrefix: forumMembershipsLabelPrefix,
        labelSuffix: forumMembershipsLabelSuffix,
      },
    ],
  };
}
