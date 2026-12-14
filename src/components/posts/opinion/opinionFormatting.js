import { formatNumber } from "@/utils/numbers";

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
