import { formatNumber } from "../../../shared/utils/date";

export const formatOpinionStatus = ({ status, participantCount }) => {
  if (status === "active") {
    const safeCount = Number.isFinite(participantCount) ? participantCount : 0;
    return {
      label: "Activo",
      detail: safeCount ? `${formatNumber(safeCount)} miembros` : "",
    };
  }

  return {
    label: "Inactivo",
    detail: "",
  };
};

export const formatOpinionFormat = (format) => {
  switch (format) {
    case "poll":
      return "Encuesta";
    case "ama":
      return "AMA";
    case "debate":
      return "Debate";
    default:
      return "";
  }
};
