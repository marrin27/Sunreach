/**
 * French locale namespace for `opinionIntegrity`.
 *
 * @type {Record<string, unknown>}
 */
const opinionIntegrity = {
  status: {
    normal: {
      label: "",
      description: "",
    },
    "disguised-as-news": {
      label: "Présentée à tort comme une actualité",
      description:
        "Cette opinion se présente comme une information neutre mais fonctionne comme un contenu d'actualité, contournant le processus de vérification des actualités.",
    },
  },
};

export default opinionIntegrity;