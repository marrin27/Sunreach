/**
 * Spanish locale namespace for `reputation`.
 *
 * @type {Record<string, unknown>}
 */
const reputation = {
  dialog: {
    title: "Reputación de la noticia",
    score: "Puntuación de reputación: {{score}} / 120",
    updatedAt: "Última verificación: {{updatedLabel}}",
    consequences:
      "Una puntuación más alta significa que el algoritmo trata actualmente esta noticia como más fiable. Los efectos prácticos exactos de una puntuación baja o alta —por ejemplo, en cuánta visibilidad recibe esta noticia frente a otros usuarios— aún no están definidos por el equipo de producto.",
  },
  status: {
    verified: {
      label: "Verificada",
      description:
        "Esta noticia ha sido verificada por el algoritmo y cuenta con evidencia consistente.",
    },
    pending: {
      label: "Verificación pendiente",
      description:
        "Esta noticia está siendo verificada por el algoritmo. Su fiabilidad está pendiente de confirmación.",
    },
    disputed: {
      label: "Dudosa",
      description:
        "Esta noticia carece de pruebas sólidas o las evidencias disponibles son de baja calidad.",
    },
    false: {
      label: "Falsa",
      description:
        "Esta noticia ha sido desmentida por el algoritmo al detectar datos engañosos o falacias.",
    },
    unavailable: {
      label: "No disponible",
      description:
        "No se pudo cargar el resultado de verificación de esta noticia. Inténtalo de nuevo más tarde.",
    },
    "disguised-as-opinion": {
      label: "Presentada engañosamente como opinión",
      description:
        "Esta noticia se presenta como información objetiva, pero funciona como contenido de opinión, aprovechando la credibilidad periodística sin revelar su enfoque subjetivo.",
    },
    developing: {
      label: "En desarrollo",
      description:
        "Esta noticia describe algo que aún no ha ocurrido. La evidencia disponible es sólida, pero no puede verificarse por completo hasta que el hecho descrito ocurra de verdad.",
    },
  },
};

export default reputation;