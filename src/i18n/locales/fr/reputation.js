/**
 * French locale namespace for `reputation`.
 *
 * @type {Record<string, unknown>}
 */
const reputation = {
  status: {
    veraz: {
      label: "Vérifiée",
      description:
        "Cette news a été confirmée par l'algorithme de vérification et dispose de preuves cohérentes.",
    },
    "no-verificada": {
      label: "Non vérifiée",
      description:
        "Cette news n'a pas encore été vérifiée par l'algorithme. Sa fiabilité est en attente de révision.",
    },
    dudosa: {
      label: "Douteuse",
      description:
        "Cette news manque de preuves solides ou les preuves disponibles sont de faible qualité.",
    },
    falsa: {
      label: "Fausse",
      description:
        "Cette news a été démentie par l'algorithme après détection de données trompeuses ou de sophismes.",
    },
  },
};

export default reputation;
