import { formatRelativeTime } from "./date";

const STATUS_CONFIG = {
  veraz: {
    label: "Veraz",
    icon: "fa-solid fa-circle-check",
    description:
      "Esta noticia ha sido confirmada por el algoritmo de verificación y cuenta con evidencia consistente.",
  },
  "no-verificada": {
    label: "No verificada",
    icon: "fa-solid fa-circle-question",
    description:
      "Esta noticia aún no ha sido verificada por el algoritmo. Su confiabilidad está pendiente de revisión.",
  },
  dudosa: {
    label: "Dudosa",
    icon: "fa-solid fa-circle-exclamation",
    description:
      "Esta noticia carece de pruebas sólidas o las evidencias disponibles son de baja calidad.",
  },
  falsa: {
    label: "Falsa",
    icon: "fa-solid fa-circle-xmark",
    description:
      "Esta noticia ha sido desmentida por el algoritmo al detectar datos engañosos o falacias.",
  },
};

const DEFAULT_STATUS = "no-verificada";

export function getReputationState(post, { now = Date.now() } = {}) {
  if (!post) {
    return {
      status: DEFAULT_STATUS,
      ...STATUS_CONFIG[DEFAULT_STATUS],
      updatedLabel: "",
    };
  }

  const reputation = post.reputation ?? post.reputationStatus ?? post.trustStatus ?? {};
  const rawStatus =
    (typeof reputation === "string" ? reputation : reputation?.status) ||
    post.reputationStatus ||
    post.trustStatus ||
    DEFAULT_STATUS;
  const status = STATUS_CONFIG[rawStatus] ? rawStatus : DEFAULT_STATUS;
  const updatedAt =
    (typeof reputation === "object" ? reputation?.updatedAt : null) ||
    post.reputationUpdatedAt ||
    post.trustUpdatedAt ||
    null;
  const updatedLabel =
    status === "no-verificada" || !updatedAt
      ? ""
      : formatRelativeTime(updatedAt, { now });

  return {
    status,
    ...STATUS_CONFIG[status],
    updatedLabel,
  };
}
