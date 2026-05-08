/**
 * Spanish locale namespace for `reputation`.
 *
 * @type {Record<string, unknown>}
 */
const reputation = {
  status: {
    veraz: {
      label: "Veraz",
      description:
        "Esta noticia ha sido confirmada por el algoritmo de verificación y cuenta con evidencia consistente.",
    },
    "no-verificada": {
      label: "No verificada",
      description:
        "Esta noticia aún no ha sido verificada por el algoritmo. Su confiabilidad está pendiente de revisión.",
    },
    dudosa: {
      label: "Dudosa",
      description:
        "Esta noticia carece de pruebas sólidas o las evidencias disponibles son de baja calidad.",
    },
    falsa: {
      label: "Falsa",
      description:
        "Esta noticia ha sido desmentida por el algoritmo al detectar datos engañosos o falacias.",
    },
  },
};

export default reputation;
