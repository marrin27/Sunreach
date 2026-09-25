/**
 * French locale namespace for `reputation`.
 *
 * @type {Record<string, unknown>}
 */
const reputation = {
  dialog: {
    title: "Réputation de l'actualité",
    score: "Score de réputation : {{score}} / 120",
    updatedAt: "Dernière vérification : {{updatedLabel}}",
    consequences:
      "Un score plus élevé signifie que l'algorithme considère actuellement cette actualité comme plus fiable. Les effets pratiques exacts d'un score bas ou élevé — par exemple, sur la visibilité de cette actualité auprès des autres utilisateurs — ne sont pas encore définis par l'équipe produit.",
  },
  status: {
    verified: {
      label: "Vérifiée",
      description:
        "Cette actualité a été vérifiée par l'algorithme et dispose de preuves cohérentes.",
    },
    pending: {
      label: "Vérification en attente",
      description:
        "Cette actualité est en cours de vérification par l'algorithme. Sa fiabilité est en attente de confirmation.",
    },
    disputed: {
      label: "Douteuse",
      description:
        "Cette actualité manque de preuves solides ou les preuves disponibles sont de faible qualité.",
    },
    false: {
      label: "Fausse",
      description:
        "Cette actualité a été démentie par l'algorithme après détection de données trompeuses ou de sophismes.",
    },
    unavailable: {
      label: "Indisponible",
      description:
        "Impossible de charger le résultat de vérification de cette actualité. Veuillez réessayer plus tard.",
    },
    "disguised-as-opinion": {
      label: "Présentée à tort comme une opinion",
      description:
        "Cette actualité se présente comme une information objective mais fonctionne comme un contenu d'opinion, empruntant la crédibilité journalistique sans révéler son angle subjectif.",
    },
    developing: {
      label: "En développement",
      description:
        "Cette actualité décrit quelque chose qui ne s'est pas encore produit. Les preuves disponibles sont solides, mais elle ne peut pas être pleinement vérifiée tant que l'événement décrit ne s'est pas réellement produit.",
    },
  },
};

export default reputation;