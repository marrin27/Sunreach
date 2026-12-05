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
  const forumMembershipsRaw = Number(stats.forumMemberships ?? 0);
  const forumMembershipsCount = formatNumber(forumMembershipsRaw);
  // The count must stay numeric so `_one`/`_other` plural variants are resolved;
  // a pre-formatted string would fall back to the bare "{{count}} forums" text.
  const forumMembershipsLabel = t(
    "profile.stats.forumsMembership",
    { count: forumMembershipsRaw },
    "In {{count}} forums"
  );
  const [forumMembershipsLabelPrefix = "", forumMembershipsLabelSuffix = ""] =
    forumMembershipsLabel.split(String(forumMembershipsRaw));
  const forumMembershipsDisplayLabel = `${forumMembershipsLabelPrefix}${forumMembershipsCount}${forumMembershipsLabelSuffix}`;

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
        id: "posts",
        value: formatNumber(stats.posts ?? 0),
        label: t("profile.stats.posts", {}, "Posts"),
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
        label: forumMembershipsDisplayLabel,
        emphasizedValue: forumMembershipsCount,
        labelPrefix: forumMembershipsLabelPrefix,
        labelSuffix: forumMembershipsLabelSuffix,
      },
    ],
  };
}
