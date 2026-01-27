import { formatNumber } from "../../shared/utils/date";

export const formatDebateStatus = ({ status, participantCount }) => {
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

export const formatLinkLabel = (link) => {
  if (!link) {
    return "";
  }

  if (link.label) {
    return link.label;
  }

  if (link.url) {
    try {
      const url = new URL(link.url);
      return url.hostname.replace(/^www\./, "");
    } catch (error) {
      return link.url;
    }
  }

  return "";
};
