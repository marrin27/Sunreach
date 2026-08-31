/**
 * Spanish locale namespace for `reputation`.
 *
 * @type {Record<string, unknown>}
 */
const reputation = {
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
  },
};

export default reputation;