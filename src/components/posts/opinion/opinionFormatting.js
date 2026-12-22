import { formatNumber } from "@/utils/numbers";

/**
 * Resolves the status id shown on an opinion. Only polls have a lifecycle
 * (open until `endsAt`), so every other opinion (default, AMA, debate) has no
 * status at all.
 *
 * @param {object} params
 * @param {boolean} params.isPoll Whether the opinion renders a poll.
 * @param {boolean} params.isPollClosed Whether the poll already ended.
 * @param {string} [params.status] Explicit status id, honored for polls only.
 * @returns {"active"|"inactive"|null} Status id, or null when not applicable.
 */
export const resolveOpinionStatusId = ({ isPoll, isPollClosed, status }) => {
  if (!isPoll) return null;
  if (status === "active" || status === "inactive") return status;
  return isPollClosed ? "inactive" : "active";
};

/**
 * Formats the status metadata shown on opinion cards and detail panels.
 *
 * @param {object} params
 * @param {string} params.status Opinion status id.
 * @param {number} params.participantCount Number of participating members.
 * @param {Function} t Optional translation function.
 * @returns {object} Localized status label and optional detail text.
 */
export const formatOpinionStatus = ({ status, participantCount }, t) => {
  if (status === "active") {
    const safeCount = Number.isFinite(participantCount) ? participantCount : 0;
    return {
      label: t ? t("post.status.active", {}, "Active") : "Activo",
      detail: safeCount
        ? t
          ? t("post.status.membersCount", { count: formatNumber(safeCount), pluralCount: Number(safeCount) }, "{{count}} members")
          : `${formatNumber(safeCount)} miembros`
        : "",
    };
  }

  return {
    label: t ? t("post.status.inactive", {}, "Inactive") : "Inactivo",
    detail: "",
  };
};

/**
 * Formats an opinion subtype for display.
 *
 * @param {string} format Opinion format id.
 * @param {Function} t Optional translation function.
 * @returns {string} Localized format label, or an empty string for default
 * opinions.
 */
export const formatOpinionFormat = (format, t) => {
  switch (format) {
    case "poll":
      return t ? t("post.opinionTypes.poll", {}, "Poll") : "Encuesta";
    case "ama":
      return t ? t("post.opinionTypes.ama", {}, "AMA") : "AMA";
    case "debate":
      return t ? t("post.opinionTypes.debate", {}, "Debate") : "Debate";
    default:
      return "";
  }
};
