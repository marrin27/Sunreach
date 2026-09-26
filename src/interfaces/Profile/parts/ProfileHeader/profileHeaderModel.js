import { formatNumber } from "@/utils/numbers";
import { formatJoinedLabel } from "@/utils/date";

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
    "profile.stats.forumsMembership",
    { count: forumMembershipsCount },
    "{{count}} forums"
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
