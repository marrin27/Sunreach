import { formatNumber } from "../../../shared/utils/numbers";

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
