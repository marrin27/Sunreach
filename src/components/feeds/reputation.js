import { formatRelativeTime } from "../../utils/date";

const STATUS_CONFIG = {
  veraz: {
    label: "Veraz",
    icon: "fa-solid fa-circle-check",
    description:
      "Esta noticia ha sido confirmada por el algoritmo de verificacion y cuenta con evidencia consistente.",
  },
  "no-verificada": {
    label: "No verificada",
    icon: "fa-solid fa-circle-question",
    description:
      "Esta noticia aun no ha sido verificada por el algoritmo. Su confiabilidad esta pendiente de revision.",
  },
  dudosa: {
    label: "Dudosa",
    icon: "fa-solid fa-circle-exclamation",
    description:
      "Esta noticia carece de pruebas solidas o las evidencias disponibles son de baja calidad.",
  },
  falsa: {
    label: "Falsa",
    icon: "fa-solid fa-circle-xmark",
    description:
      "Esta noticia ha sido desmentida por el algoritmo al detectar datos enganosos o falacias.",
  },
};

const DEFAULT_STATUS = "no-verificada";

export function getReputationState(news, { now = Date.now(), t = null } = {}) {
  if (!news) {
    return {
      status: DEFAULT_STATUS,
      ...STATUS_CONFIG[DEFAULT_STATUS],
      updatedLabel: "",
    };
  }

  const reputation = news.reputation ?? news.reputationStatus ?? news.trustStatus ?? {};
  const rawStatus =
    (typeof reputation === "string" ? reputation : reputation?.status) ||
    news.reputationStatus ||
    news.trustStatus ||
    DEFAULT_STATUS;
  const status = STATUS_CONFIG[rawStatus] ? rawStatus : DEFAULT_STATUS;
  const updatedAt =
    (typeof reputation === "object" ? reputation?.updatedAt : null) ||
    news.reputationUpdatedAt ||
    news.trustUpdatedAt ||
    null;
  const updatedLabel =
    status === "no-verificada" || !updatedAt
      ? ""
      : formatRelativeTime(updatedAt, { now });

  return {
    status,
    ...STATUS_CONFIG[status],
    label: t ? t(`reputation.status.${status}.label`, {}, STATUS_CONFIG[status].label) : STATUS_CONFIG[status].label,
    description: t
      ? t(`reputation.status.${status}.description`, {}, STATUS_CONFIG[status].description)
      : STATUS_CONFIG[status].description,
    updatedLabel,
  };
}
