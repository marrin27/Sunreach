import { formatNumber } from "../../../utils/numbers";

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
      label: t ? t("feed.status.active", {}, "Activo") : "Activo",
      detail: safeCount
        ? t
          ? t("feed.status.membersCount", { count: formatNumber(safeCount) }, "{{count}} miembros")
          : `${formatNumber(safeCount)} miembros`
        : "",
    };
  }

  return {
    label: t ? t("feed.status.inactive", {}, "Inactivo") : "Inactivo",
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
      return t ? t("feed.opinionTypes.poll", {}, "Encuesta") : "Encuesta";
    case "ama":
      return t ? t("feed.opinionTypes.ama", {}, "AMA") : "AMA";
    case "debate":
      return t ? t("feed.opinionTypes.debate", {}, "Debate") : "Debate";
    default:
      return "";
  }
};
